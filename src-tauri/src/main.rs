#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::{fs, io, io::Write, path::Path};
use tauri::Manager;

const SLOT: &str = "partida.json";

fn read_slot(dir: &Path) -> io::Result<Option<String>> {
    match fs::read_to_string(dir.join(SLOT)) {
        Ok(text) => Ok(Some(text)),
        Err(e) if e.kind() == io::ErrorKind::NotFound => Ok(None),
        Err(e) => Err(e),
    }
}

fn write_slot(dir: &Path, data: &str) -> io::Result<()> {
    if data.len() > 1024 * 1024 || !serde_json::from_str::<serde_json::Value>(data)?.is_object() {
        return Err(io::Error::new(io::ErrorKind::InvalidData, "Partida inválida"));
    }
    fs::create_dir_all(dir)?;
    let temp = dir.join("partida.tmp");
    let mut file = fs::File::create(&temp)?;
    file.write_all(data.as_bytes())?;
    file.sync_all()?;
    drop(file);
    fs::rename(temp, dir.join(SLOT))
}

// Neither command accepts a path from the webview.
#[tauri::command]
fn read_save(app: tauri::AppHandle) -> Result<Option<String>, String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    read_slot(&dir).map_err(|e| e.to_string())
}

#[tauri::command]
fn write_save(app: tauri::AppHandle, data: String) -> Result<(), String> {
    let dir = app.path().app_local_data_dir().map_err(|e| e.to_string())?;
    write_slot(&dir, &data).map_err(|e| e.to_string())
}

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![read_save, write_save])
        .run(tauri::generate_context!())
        .expect("No se pudo iniciar Horsepower");
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn missing_replace_and_reject_invalid_save() {
        let dir = std::env::temp_dir().join(format!("horsepower-test-{}", std::process::id()));
        fs::create_dir(&dir).unwrap();
        assert_eq!(read_slot(&dir).unwrap(), None);
        write_slot(&dir, r#"{"tick":1}"#).unwrap();
        write_slot(&dir, r#"{"tick":2}"#).unwrap();
        assert!(write_slot(&dir, "{").is_err());
        assert!(write_slot(&dir, "null").is_err());
        assert_eq!(read_slot(&dir).unwrap().as_deref(), Some(r#"{"tick":2}"#));
        fs::remove_file(dir.join(SLOT)).unwrap();
        fs::remove_dir(dir).unwrap();
    }
}
