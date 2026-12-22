import { useState } from "react";
import { DEFAULT_MOVES } from "./game/rules";
import type { Move } from "./game/types";
import { GameplayScreen } from "./gameplayScreen";
import { SettingsScreen } from "./settingsScreen";

type Screen = "settings" | "gameplay";

export default function App() {
  const [moves, setMoves] = useState<Move[]>([...DEFAULT_MOVES]);
  const [screen, setScreen] = useState<Screen>("gameplay");

  if (screen === "gameplay") {
    return (
      <div>
        <GameplayScreen
          moves={moves}
          onSettingsButtonClick={() => {
            setScreen("settings");
          }}
        ></GameplayScreen>
      </div>
    );
  }

  if (screen === "settings") {
    return (
      <div>
        <SettingsScreen
          moves={moves}
          onApply={(nextMoves) => {
            setMoves(nextMoves);
            setScreen("gameplay");
          }}
          onCancel={() => {
            setScreen("gameplay");
          }}
        ></SettingsScreen>
      </div>
    );
  }
}
