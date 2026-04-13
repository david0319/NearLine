#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use printpdf::*;
use serde::Serialize;
use std::fs::File;
use std::io::BufWriter;
use std::process::Command;

#[derive(Serialize)]
struct CommandError {
    exit_code: i32,
    stderr: String,
}

fn run_osascript(script: &str) -> Result<String, CommandError> {
    let output = Command::new("osascript")
        .arg("-e")
        .arg(script)
        .output()
        .map_err(|e| CommandError {
            exit_code: -1,
            stderr: e.to_string(),
        })?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).to_string())
    } else {
        Err(CommandError {
            exit_code: output.status.code().unwrap_or(-1),
            stderr: String::from_utf8_lossy(&output.stderr).to_string(),
        })
    }
}

#[tauri::command]
fn create_note(title: String, body: String) -> Result<String, CommandError> {
    let script = format!(
        r#"tell application \"Notes\"
set targetFolder to folder \"Notes\" of account \"iCloud\"
make new note at targetFolder with properties {{name:\"{}\", body:\"{}\"}}
end tell"#,
        title.replace("\"", "\\\""),
        body.replace("\"", "\\\"").replace("\n", "<br/>")
    );
    run_osascript(&script)
}

#[tauri::command]
fn append_to_note_by_title(title: String, body: String) -> Result<String, CommandError> {
    let script = format!(
        r#"tell application \"Notes\"
set targetNote to first note whose name is \"{}\"
set body of targetNote to (body of targetNote) & \"<br/><br/>{}\"
end tell"#,
        title.replace("\"", "\\\""),
        body.replace("\"", "\\\"").replace("\n", "<br/>")
    );
    run_osascript(&script)
}

#[tauri::command]
fn export_pdf_from_html(path: String, html: String) -> Result<(), String> {
    let (doc, page1, layer1) = PdfDocument::new("NearLine Export", Mm(210.0), Mm(297.0), "Layer 1");
    let layer = doc.get_page(page1).get_layer(layer1);
    let font = doc
        .add_builtin_font(BuiltinFont::Helvetica)
        .map_err(|e| e.to_string())?;

    let text = html.replace('<', " ").replace('>', " ");
    let mut y = 280.0;
    for line in text.lines() {
        layer.use_text(line, 10.0, Mm(10.0), Mm(y), &font);
        y -= 6.0;
        if y < 10.0 {
            break;
        }
    }

    doc.save(&mut BufWriter::new(File::create(path).map_err(|e| e.to_string())?))
        .map_err(|e| e.to_string())?;
    Ok(())
}

fn main() {
    tauri::Builder::default()
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_fs::init())
        .plugin(tauri_plugin_store::Builder::default().build())
        .plugin(tauri_plugin_shell::init())
        .invoke_handler(tauri::generate_handler![
            create_note,
            append_to_note_by_title,
            export_pdf_from_html
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
