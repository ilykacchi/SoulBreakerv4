import { useEffect, useState } from 'react';
import { ArenaScreen } from './components/ArenaScreen';
import { LoreScreen } from './components/LoreScreen';
import { MainHubScreen } from './components/MainHubScreen';
import { TitleScreen } from './components/TitleScreen';
import { GameModeId, HubStore, loadHubStore } from './game/hubState';
import { soundEngine } from './game/soundEngine';

type AppScreen = 'title' | 'lore' | 'hub' | 'arena';

function resolveInitialScreen(): AppScreen {
  if (typeof window === 'undefined') return 'title';
  const params = new URLSearchParams(window.location.search);
  const autostart = params.get('autostart');
  if (autostart === '1' || autostart === 'hub') return 'hub';
  if (autostart === 'arena') return 'arena';
  return 'title';
}

export default function App() {
  const [screen, setScreen] = useState<AppScreen>(resolveInitialScreen);
  const [hubStore, setHubStore] = useState<HubStore>(() => loadHubStore());
  const [gameMode, setGameMode] = useState<GameModeId>('sector-run');
  const [practiceBossId, setPracticeBossId] = useState<string | null>(null);

  useEffect(() => {
    const unlockAudio = () => {
      soundEngine.unlock();
    };
    window.addEventListener('pointerdown', unlockAudio, { passive: true });
    window.addEventListener('touchstart', unlockAudio, { passive: true });
    window.addEventListener('keydown', unlockAudio, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlockAudio);
      window.removeEventListener('touchstart', unlockAudio);
      window.removeEventListener('keydown', unlockAudio);
    };
  }, []);

  let content = null;
  if (screen === 'title') {
    content = <TitleScreen onStart={() => setScreen('lore')} />;
  } else if (screen === 'lore') {
    content = (
      <LoreScreen
        onComplete={() => setScreen('hub')}
        onBack={() => setScreen('title')}
      />
    );
  } else if (screen === 'hub') {
    content = (
      <MainHubScreen
        onPlaySingleplayer={(latestStore, modeOrBossRush, nextPracticeBossId) => {
          setHubStore(latestStore);
          const nextMode: GameModeId =
            typeof modeOrBossRush === 'string'
              ? modeOrBossRush
              : modeOrBossRush
                ? 'boss-rush'
                : 'sector-run';
          setGameMode(nextMode);
          setPracticeBossId(nextMode === 'boss-practice' ? (nextPracticeBossId ?? null) : null);
          setScreen('arena');
        }}
        onBackToTitle={() => setScreen('title')}
      />
    );
  } else {
    content = (
      <ArenaScreen
        hubStore={hubStore}
        mode={gameMode}
        bossRush={gameMode === 'boss-rush'}
        practiceBossId={practiceBossId}
        onExitToHub={() => {
          setHubStore(loadHubStore());
          setScreen('hub');
        }}
        onExitToTitle={() => setScreen('title')}
      />
    );
  }

  return (
    <div
      data-screen={screen}
      className="crt-curved-vignette relative h-[100dvh] w-full overflow-hidden bg-black select-none"
    >
      {content}
    </div>
  );
}
