const vscode = require('vscode');

let decorationLayers = [];
let activeEditor = null;
let currentLine = -1;
let animationTimeout = null;

function activate(context) {

    activeEditor = vscode.window.activeTextEditor;

    createDecorationLayers();

    if (activeEditor) {
        highlightLine(activeEditor.selection.active.line);
    }

    vscode.window.onDidChangeActiveTextEditor(editor => {
        activeEditor = editor;
        if (editor) {
            highlightLine(editor.selection.active.line);
        }
    });

    vscode.window.onDidChangeTextEditorSelection(event => {
        if (!event.textEditor) return;

        const newLine = event.selections[0].active.line;

        if (newLine !== currentLine) {
            highlightLine(newLine);
        }
    });
}

function createDecorationLayers() {
    const config = vscode.workspace.getConfiguration('focusLineHighlighter');
    const baseColor = config.get('color') || '255,255,0';

    const opacities = [0.05, 0.08, 0.12, 0.18];

    decorationLayers = opacities.map(opacity =>
        vscode.window.createTextEditorDecorationType({
            backgroundColor: `rgba(${baseColor}, ${opacity})`,
            isWholeLine: true,
            borderRadius: '6px',
            border: `1px solid rgba(${baseColor}, 0.25)`
        })
    );
}

function highlightLine(line) {
    if (!activeEditor) return;

    currentLine = line;

    const range = activeEditor.document.lineAt(line).range;

    decorationLayers.forEach(layer => {
        activeEditor.setDecorations(layer, []);
    });

    let step = 0;

    if (animationTimeout) {
        clearInterval(animationTimeout);
    }

    animationTimeout = setInterval(() => {
        if (step >= decorationLayers.length) {
            clearInterval(animationTimeout);
            return;
        }

        activeEditor.setDecorations(decorationLayers[step], [range]);
        step++;

    }, 40);
}

function deactivate() {}

module.exports = {
    activate,
    deactivate
};