import os
import sys
import webbrowser
from pathlib import Path

def main():
    app_dir = Path(__file__).parent.resolve()
    index_path = app_dir / "index.html"
    index_url = index_path.as_uri()

    print("==========================================================")
    print("      CAPACITY MASTER - PORTABLE PYTHON LAUNCHER          ")
    print("==========================================================")
    print(f"Abriendo aplicación desde: {index_path}")

    # Try PyQt5 WebEngine desktop app window if installed
    try:
        from PyQt5.QtWidgets import QApplication
        from PyQt5.QtWebEngineWidgets import QWebEngineView
        from PyQt5.QtCore import QUrl

        app = QApplication(sys.argv)
        app.setApplicationName("Capacity Master - Gestión de Saturación")

        view = QWebEngineView()
        view.setWindowTitle("Capacity Master - Cuantificación de Trabajo y Esfuerzo")
        view.resize(1400, 900)
        view.load(QUrl(index_url))
        view.showMaximized()

        sys.exit(app.exec_())
    except Exception as e:
        print(f"Iniciando en navegador por defecto: {e}")
        webbrowser.open(index_url)

if __name__ == "__main__":
    main()
