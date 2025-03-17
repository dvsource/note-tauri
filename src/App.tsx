import { useEffect, useRef, useState } from "react";
import "./App.css";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa";
import { Button } from "./components/ui/button";
import { Input } from "./components/ui/input";
import { invoke } from '@tauri-apps/api/core'
import { Window } from "@tauri-apps/api/window";

const DEFAULT_NOTE_TEXT = "Type your note here...";

function App() {
  const [lastPressTime, setLastPressTime] = useState(0);
  const doublePressInterval = 300;
  const contentEditableRef = useRef<HTMLDivElement>(null);

  const handleKeyDown = (event: { key: string; }) => {
    if (event.key === "Escape") {
      const currentTime = Date.now();
      if (currentTime - lastPressTime < doublePressInterval) {
        handleDoublePress();
      }
      setLastPressTime(currentTime);
    }
  };

  const handleDoublePress = () => {
    invoke('escape').then();
  };

  useEffect(() => {
    const setupFocusListener = async () => {
      const unlisten = await Window.getCurrent().onFocusChanged(({ payload: focused }: { payload: boolean }) => {
        console.log('Focus changed, window is focused? ' + focused);
        if (!focused && contentEditableRef.current && contentEditableRef.current.innerText === '') {
          contentEditableRef.current.innerText = DEFAULT_NOTE_TEXT;
        }
      });

      return unlisten;
    };

    const unlistenPromise = setupFocusListener();

    return () => {
      unlistenPromise.then(unlisten => unlisten());
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [lastPressTime]);

  return (
    <main className="p-2 h-screen flex flex-col">
      <header className="flex items-center justify-between mb-2 gap-1">
        <div className="flex items-center space-x-1">
          <Button variant="outline" size="icon" className="cursor-pointer border-stone-500 border-2 border-b-4">
            <FaArrowLeft />
          </Button>
          <Button variant="outline" size="icon" className="cursor-pointer border-stone-500 border-2 border-b-4">
            <FaArrowRight />
          </Button>
        </div>
        <Input type="text" placeholder="Search notes..." className="p-1 rounded border-stone-500 border-2 border-b-4" />
      </header>
      <section className="rounded shadow flex-1">
        <div
          tabIndex={0}
          contentEditable suppressContentEditableWarning
          ref={contentEditableRef}
          className="min-h-full p-2 border rounded"
          onFocus={(e) => {
            if (e.target.innerText === DEFAULT_NOTE_TEXT) {
              e.target.innerText = "";
            }
          }}
          onBlur={(e) => {
            if (e.target.innerText === "") {
              e.target.innerText = DEFAULT_NOTE_TEXT;
            }
          }}
        >
          {DEFAULT_NOTE_TEXT}
        </div>
      </section>
    </main>
  );
}

export default App;
