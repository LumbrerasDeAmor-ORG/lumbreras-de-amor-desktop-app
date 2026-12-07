use std::net::TcpStream;
use std::process::{Child, Command};
use std::sync::Mutex;
use std::time::Duration;
use tauri::{Manager, RunEvent};

struct SidecarState(Mutex<Option<Child>>);

fn puerto_sidecar_activo() -> bool {
    TcpStream::connect_timeout(
        &"127.0.0.1:4111".parse().unwrap(),
        Duration::from_millis(200),
    )
    .is_ok()
}

fn iniciar_sidecar(app_handle: &tauri::AppHandle) -> Option<Child> {
    if puerto_sidecar_activo() {
        return None;
    }

    let exe_dir = std::env::current_exe().ok()?.parent()?.to_path_buf();
    let nombre_bin = if cfg!(target_os = "windows") {
        "data-sidecar.exe"
    } else {
        "data-sidecar"
    };
    let ruta_bin = exe_dir.join(nombre_bin);
    if !ruta_bin.exists() {
        log::warn!("Sidecar no encontrado en {:?}", ruta_bin);
        return None;
    }

    let mut cmd = Command::new(&ruta_bin);
    cmd.current_dir(&exe_dir);

    if std::env::var_os("DATABASE_URL").is_none() {
        if let Ok(app_data_dir) = app_handle.path().app_data_dir() {
            let _ = std::fs::create_dir_all(&app_data_dir);
            let db_path = app_data_dir.join("local.db");
            cmd.env("DATABASE_URL", format!("file:{}", db_path.to_string_lossy()));
        }
    }

    if let Some(url) = option_env!("TURSO_DATABASE_URL") {
        if !url.is_empty() && std::env::var_os("TURSO_DATABASE_URL").is_none() {
            cmd.env("TURSO_DATABASE_URL", url);
        }
    }
    if let Some(token) = option_env!("TURSO_AUTH_TOKEN") {
        if !token.is_empty() && std::env::var_os("TURSO_AUTH_TOKEN").is_none() {
            cmd.env("TURSO_AUTH_TOKEN", token);
        }
    }

    #[cfg(target_os = "windows")]
    {
        use std::os::windows::process::CommandExt;
        const CREATE_NO_WINDOW: u32 = 0x0800_0000;
        cmd.creation_flags(CREATE_NO_WINDOW);
    }

    match cmd.spawn() {
        Ok(child) => {
            log::info!("Sidecar iniciado correctamente ({:?})", ruta_bin);
            Some(child)
        }
        Err(e) => {
            log::error!("No se pudo iniciar el sidecar {:?}: {}", ruta_bin, e);
            None
        }
    }
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    let app = tauri::Builder::default()
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(SidecarState(Mutex::new(None)))
        .setup(|app| {
            if cfg!(debug_assertions) {
                app.handle().plugin(
                    tauri_plugin_log::Builder::default()
                        .level(log::LevelFilter::Info)
                        .build(),
                )?;
            }
            if let Some(child) = iniciar_sidecar(app.handle()) {
                if let Ok(mut guard) = app.state::<SidecarState>().0.lock() {
                    *guard = Some(child);
                }
            }
            Ok(())
        })
        .build(tauri::generate_context!())
        .expect("error while building tauri application");

    app.run(|app_handle, event| {
        if let RunEvent::Exit = event {
            if let Ok(mut guard) = app_handle.state::<SidecarState>().0.lock() {
                if let Some(mut child) = guard.take() {
                    let _ = child.kill();
                    let _ = child.wait();
                }
            }
        }
    });
}
