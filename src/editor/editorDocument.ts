export type EditorCommand = { name: string; value?: string; id?: string };

export function editorDocument(initialHtml: string, dark: boolean, transparent = false): string {
  return `<!doctype html><html><head><meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    html,body { margin:0; min-height:100%; font-family:system-ui,sans-serif; }
    body { color:${dark ? '#f2f2f2' : '#111111'}; background:${transparent ? 'transparent' : dark ? '#121212' : '#ffffff'}; }
    #editor { box-sizing:border-box; min-height:100vh; padding:16px; outline:none; font-size:16px; line-height:1.5; overflow-wrap:anywhere; }
    #editor:empty:before { content:'Escreva aqui...'; opacity:.55; }
    img { display:block; max-width:100%; height:auto; margin:8px 0; }
    mark { background:rgba(250,204,21,0.14); color:inherit; }
  </style></head><body><div id="editor" contenteditable="true">${initialHtml}</div>
  <script>
    var editor = document.getElementById('editor');
    editor.querySelectorAll('[style]').forEach(function(element) {
      var color = element.style.backgroundColor || '';
      if (color.indexOf('250') !== -1 && color.indexOf('204') !== -1) {
        element.style.backgroundColor = 'rgba(250, 204, 21, 0.14)';
      }
    });
    var savedRange = null;
    var selectedImage = null;
    function textOffsets(range) {
      if (!range || !editor.contains(range.commonAncestorContainer)) return null;
      var before = document.createRange();
      before.selectNodeContents(editor);
      before.setEnd(range.startContainer, range.startOffset);
      return { start:before.toString().length, end:before.toString().length + range.toString().length };
    }
    function restoreOffsets(offsets) {
      if (!offsets) return null;
      var walker = document.createTreeWalker(editor, NodeFilter.SHOW_TEXT);
      var node, position = 0, startNode = null, startOffset = 0, endNode = null, endOffset = 0;
      while ((node = walker.nextNode())) {
        var next = position + node.length;
        if (!startNode && offsets.start <= next) { startNode = node; startOffset = offsets.start - position; }
        if (offsets.end <= next) { endNode = node; endOffset = offsets.end - position; break; }
        position = next;
      }
      if (!startNode || !endNode) return null;
      var range = document.createRange();
      range.setStart(startNode, startOffset); range.setEnd(endNode, endOffset);
      var selection = window.getSelection();
      selection.removeAllRanges(); selection.addRange(range);
      savedRange = range.cloneRange();
      return range;
    }
    function hasHighlight(range) {
      if (!range) return false;
      var node = range.startContainer;
      if (node.nodeType === 1) node = node.childNodes[range.startOffset] || node;
      while (node.firstChild && node.nodeType === 1) node = node.firstChild;
      if (node.nodeType === 3) node = node.parentElement;
      while (node && node !== editor) {
        var color = node.style && node.style.backgroundColor || '';
        if (node.tagName === 'MARK' || (color.indexOf('250') !== -1 && color.indexOf('204') !== -1)) return true;
        node = node.parentElement;
      }
      return false;
    }
    function send(message) {
      var data = JSON.stringify(message);
      if (window.ReactNativeWebView) window.ReactNativeWebView.postMessage(data);
      else if (window.parent !== window) window.parent.postMessage(data, '*');
    }
    function changed() {
      var copy = editor.cloneNode(true);
      copy.querySelectorAll('img[data-image-id]').forEach(function(img) {
        img.setAttribute('src', 'note-image:' + img.getAttribute('data-image-id'));
      });
      send({ type:'change', html:copy.innerHTML });
    }
    document.addEventListener('selectionchange', function() {
      var selection = window.getSelection();
      if (selection && selection.rangeCount && editor.contains(selection.anchorNode)) {
        savedRange = selection.getRangeAt(0).cloneRange();
      }
    });
    editor.addEventListener('input', changed);
    editor.addEventListener('click', function(event) {
      selectedImage = event.target && event.target.tagName === 'IMG' ? event.target : null;
      send({ type:'imageSelection', selected:!!selectedImage });
    });
    editor.addEventListener('paste', function(event) {
      event.preventDefault();
      document.execCommand('insertText', false, event.clipboardData.getData('text/plain'));
    });
    editor.addEventListener('drop', function(event) { event.preventDefault(); });
    window.editorCommand = function(command) {
      if (command.name === 'theme') {
        document.body.style.background = command.value === 'dark' ? '#121212' : '#ffffff';
        document.body.style.color = command.value === 'dark' ? '#f2f2f2' : '#111111';
        return;
      }
      if (command.name === 'resizeImage' && selectedImage && editor.contains(selectedImage)) {
        selectedImage.style.width = command.value === 'original' ? '' : command.value + '%';
        selectedImage.style.height = 'auto';
        changed();
        return;
      }
      var offsets = textOffsets(savedRange);
      editor.focus();
      var selection = window.getSelection();
      var restored = restoreOffsets(offsets);
      if (command.name === 'image') {
        var image = document.createElement('img');
        image.setAttribute('data-image-id', command.id);
        image.src = command.value;
        var range = selection.rangeCount ? selection.getRangeAt(0) : null;
        if (range) {
          range.deleteContents(); range.insertNode(image); range.setStartAfter(image); range.collapse(true);
          selection.removeAllRanges(); selection.addRange(range);
        } else editor.appendChild(image);
        selectedImage = image;
        send({ type:'imageSelection', selected:true });
      } else if (command.name === 'highlight') {
        document.execCommand('hiliteColor', false, hasHighlight(restored) ? 'transparent' : 'rgba(250, 204, 21, 0.14)');
      } else if (command.name === 'heading') {
        document.execCommand('formatBlock', false, 'h2');
      } else if (command.name === 'paragraph') {
        document.execCommand('formatBlock', false, 'p');
      } else if (command.name === 'bold' || command.name === 'italic') {
        document.execCommand(command.name, false, null);
      }
      restoreOffsets(offsets);
      changed();
    };
    window.addEventListener('message', function(event) {
      try { window.editorCommand(JSON.parse(event.data)); } catch (_) {}
    });
  </script></body></html>`;
}
