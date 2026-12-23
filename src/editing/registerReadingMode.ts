
import CommentsPlugin from "../main";

import commentIcon from '../images/comment-icon.svg'
import { getCommentAuthor } from "../utils";

/**
 * Регистрация пост-процессора для рендеринга тегов комментариев в режиме чтения
 */

export function registerReadingMode(plugin: CommentsPlugin) {
    plugin.registerMarkdownPostProcessor((element, context) => {

        //элементы, где может находиться текст
        const paragraphs = element.querySelectorAll("p, li, span, h1, h2, h3, td, th");

        paragraphs.forEach(p => {

            // обрабатываем только элементы, содержащие тег комментария
            if (p.textContent && p.textContent.includes("comment:")) {

               const tagRegex = /\[comment:([0-9]+)\]/g;
                let html = p.innerHTML

                p.innerHTML = html.replace(tagRegex, (_, id) => {
                    const tagEl = document.createElement('a');
                    tagEl.className = 'comment-tag';
                    tagEl.id = id;

                    const img = document.createElement('img');
                    img.src = commentIcon;
                    img.style.width = '20px';
                    img.style.height = '20px';
                    img.style.marginRight = '3px';

                    const isDark = document.body.classList.contains('theme-dark');
                    img.style.filter = isDark ? 'invert(1)' : 'invert(0)';

                    tagEl.appendChild(img);
                    tagEl.append(getCommentAuthor());

                    return tagEl.outerHTML; 
                });

                const elemTags = p.querySelectorAll('.comment-tag')

                elemTags.forEach(t => {
                    t.addEventListener('click', async (e) => {
                        e.preventDefault();
                        const id = t.getAttribute('id');

                        await plugin.activateView(null, id);
                    })
                })

            }

        }


        )
    })
}