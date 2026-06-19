import { Editor, MarkdownView, Menu, Notice, TFile } from "obsidian";
import CommentsPlugin from "../main";


/**
 * Регистрация интерфейсных элементов управления, контекстного меню 
  */
export function registerCommands(plugin: CommentsPlugin) {

    plugin.registerEvent(
        plugin.app.workspace.on("file-menu", (menu, file) => {
            const isImage = file instanceof TFile &&
                ['png', 'jpg', 'jpeg', 'gif', 'webp', 'svg'].includes(file.extension.toLowerCase());

            if (isImage) {
                menu.addItem((item) => {
                    item
                        .setTitle('Добавить комментарий к картинке')
                        .setIcon('message-circle-plus')
                        .onClick(async () => {
                            const activeView = plugin.app.workspace.getActiveViewOfType(MarkdownView);
                            if (!activeView) return;


                            const editor = activeView.editor;
                            const lineCount = editor.lineCount();
                            let targetLine = -1;

                            for (let i = 0; i < lineCount; i++) {
                                const lineText = editor.getLine(i);
                                if (lineText.includes(file.name)) {
                                    targetLine = i;
                                    break;
                                }
                            }

                            if (targetLine !== -1) {
                                const lineLength = editor.getLine(targetLine).length;

                                editor.setSelection(
                                    { line: targetLine, ch: 0 },
                                    { line: targetLine, ch: lineLength }
                                );

                                await plugin.addComment(editor);
                            }
                        });
                });
            }
        })
    );

    // иконка на левой панели для открытия сайдбара
    plugin.addRibbonIcon('message-circle-more', 'Открыть комментарии', async () => {
        await plugin.activateView();
    });

    // пункт в контекстном меню редактора при клике правой кнопкой мыши
    plugin.registerEvent(
        plugin.app.workspace.on("editor-menu", (menu, editor, view) => {
            menu.addItem((item) => {
                item
                    .setTitle('Добавить комментарий')
                    .setIcon('message-circle-plus')
                    .onClick(async () => {
                        await plugin.addComment(editor)
                    });
            });


        }))

    //сохранение позиции при клике 
    plugin.registerDomEvent(document, "mousedown", (e) => {
        const activeView = plugin.app.workspace.getActiveViewOfType(MarkdownView);
        if (!activeView) return;

        const editor = activeView.editor;
        plugin.from = editor.getCursor("from");
        plugin.to = editor.getCursor("to");

        const target = e.target as HTMLElement;

        if (target.tagName === "IMG") {
            
             const editor = activeView.editor as any;
             const view = editor.cm;
             const target = e.target as Node;
             const pos = view.posAtDOM(target);
             if (pos == null) return;
             const line = view.state.doc.lineAt(pos);
             plugin.from = { line: line.number - 1, ch: pos - line.from };
             plugin.to = plugin.from;
             editor.focus();
             editor.setCursor(plugin.to);
             console.log(plugin.from)
            }

    });

    // команда создания комментария по выделенному тексту через палитру команд (Ctrl/Cmd + P)
    plugin.addCommand({
        id: 'add-comment',
        name: 'Добавить комментарий',
        editorCallback: async (editor: Editor) => {
        plugin.from = editor.getCursor("from");
        plugin.to = editor.getCursor("to");
            await plugin.addComment(editor)
        },
    })

    // команда удаления комментария по выделенному тегу через палитру команд (Ctrl/Cmd + P)
    plugin.addCommand({
        id: 'delete-comment',
        name: 'Удалить комментарий',
        editorCallback: async (editor: Editor) => {

            const sel = editor.getSelection();
            if (!sel || sel.trim().length === 0) return;

            const tagMatch = sel.match(/^\s*\[comment:([0-9]+)\]/);

            if (tagMatch && tagMatch[1]) {
                await plugin.deleteCommentByTagId(tagMatch[1])
                editor.replaceSelection("");
            }
            else {
                new Notice("Выделите тег комментария целиком, чтобы удалить его");
            }

        },
    })
}