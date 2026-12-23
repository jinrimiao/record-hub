import {useEffect,useRef} from 'react';
import type {ChainedCommands,Editor} from '@tiptap/core';
import type {Selection} from '@tiptap/pm/state';
import type {Node as PMNode} from '@tiptap/pm/model';

export type ToolbarRun=(command:(chain:ChainedCommands)=>ChainedCommands)=>boolean;

// Keep the exact ProseMirror selection (including AllSelection and CellSelection)
// while native controls temporarily take browser focus. Never reuse a selection
// against a different document, such as after switching records.
export function useToolbarSelection(editor:Editor|null){
  const root=useRef<HTMLDivElement>(null);
  const saved=useRef<{doc:PMNode;selection:Selection}|null>(null);
  useEffect(()=>{
    saved.current=null;
    const outside=(event:Event)=>{
      if(!root.current?.contains(event.target as Node))saved.current=null;
    };
    const rememberFocused=()=>{
      if(editor&&!editor.isDestroyed&&editor.view.hasFocus()){
        saved.current={doc:editor.state.doc,selection:editor.state.selection};
      }
    };
    document.addEventListener('pointerdown',outside,true);
    document.addEventListener('focusin',outside,true);
    editor?.on('transaction',rememberFocused);
    return()=>{
      document.removeEventListener('pointerdown',outside,true);
      document.removeEventListener('focusin',outside,true);
      editor?.off('transaction',rememberFocused);
    };
  },[editor]);
  const capture=()=>{
    if(!editor||editor.isDestroyed)return;
    const {doc,selection}=editor.state;
    if(!saved.current||saved.current.doc!==doc||editor.view.hasFocus()){
      saved.current={doc,selection};
    }
  };
  const run:ToolbarRun=command=>{
    if(!editor||editor.isDestroyed)return false;
    const {doc,selection}=editor.state;
    const previous=saved.current;
    if(previous&&previous.doc!==doc){saved.current=null;return false;}
    const target=previous?.selection||selection;
    const chain=editor.chain().command(({tr})=>{
      if(!tr.selection.eq(target))tr.setSelection(target);
      return true;
    });
    const result=command(chain).run();
    saved.current={doc:editor.state.doc,selection:editor.state.selection};
    // Focus after committing the transaction; do not schedule an asynchronous
    // setTextSelection that can collapse AllSelection or race the next command.
    editor.view.focus();
    return result;
  };
  return {root,capture,run};
}
