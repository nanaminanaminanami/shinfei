import clsx from 'clsx';
import { AnimatePresence, motion, Variants } from 'motion/react';
import { lazy, Suspense } from 'react';
import { useTranslation } from 'react-i18next';

import styles from './full-screen-player-queue.module.css';

import { Lyrics } from '/@/renderer/features/lyrics/lyrics';
import { PlayQueue } from '/@/renderer/features/now-playing/components/play-queue';
import { FullScreenSimilarSongs } from '/@/renderer/features/player/components/full-screen-similar-songs';
import { useListSettings, usePlaybackSettings, useSettingsStore } from '/@/renderer/store';
import {
    FULL_SCREEN_PANEL_ORDER,
    FullScreenPlayerPanel,
    toggleFullScreenPanel,
    useFullScreenPlayerStore,
    useFullScreenPlayerStoreActions,
} from '/@/renderer/store/full-screen-player.store';
import { ActionIcon } from '/@/shared/components/action-icon/action-icon';
import { Group } from '/@/shared/components/group/group';
import { AppIcon } from '/@/shared/components/icon/icon';
import { ItemListKey } from '/@/shared/types/types';

const AudioMotionAnalyzerVisualizer = lazy(() =>
    import('../../visualizer/components/audiomotionanalyzer/visualizer').then((module) => ({
        default: module.Visualizer,
    })),
);

const ButterchurnVisualizer = lazy(() =>
    import('../../visualizer/components/butternchurn/visualizer').then((module) => ({
        default: module.Visualizer,
    })),
);

const moduleContentVariants: Variants = {
    animate: {
        opacity: 1,
        transition: {
            duration: 0.4,
            ease: 'easeOut',
        },
        x: 0,
    },
    exit: {
        opacity: 0,
        transition: {
            duration: 0.4,
            ease: 'easeOut',
        },
        x: '10%',
    },
    initial: {
        opacity: 0,
        x: '10%',
    },
};

interface ControlItem {
    active: boolean;
    icon: keyof typeof AppIcon;
    label: string;
    onClick: () => void;
}

const Controls = () => {
    const { t } = useTranslation();
    const { openPanels } = useFullScreenPlayerStore();
    const { setStore } = useFullScreenPlayerStoreActions();
    const { webAudio } = usePlaybackSettings();

    const toggle = (panel: FullScreenPlayerPanel) =>
        setStore({ openPanels: toggleFullScreenPanel(openPanels, panel) });

    const headerItems: ControlItem[] = [
        {
            active: openPanels.includes('queue'),
            icon: 'queue',
            label: t('page.fullscreenPlayer.upNext'),
            onClick: () => toggle('queue'),
        },
        {
            active: openPanels.includes('related'),
            icon: 'related',
            label: t('page.fullscreenPlayer.related'),
            onClick: () => toggle('related'),
        },
        {
            active: openPanels.includes('lyrics'),
            icon: 'microphone',
            label: t('page.fullscreenPlayer.lyrics'),
            onClick: () => toggle('lyrics'),
        },
    ];

    if (webAudio) {
        headerItems.push({
            active: openPanels.includes('visualizer'),
            icon: 'audioLines',
            label: t('page.fullscreenPlayer.visualizer'),
            onClick: () => toggle('visualizer'),
        });
    }

    return (
        <Group
            className={clsx(styles.controlsContainer, 'full-screen-player-controls-container')}
            gap="xs"
            p="0.5rem"
            pos="absolute"
        >
            {headerItems.map((item) => (
                <div key={`tab-${item.label}`}>
                    <ActionIcon
                        icon={item.icon}
                        iconProps={{
                            color: item.active ? 'primary' : undefined,
                            size: 'lg',
                        }}
                        onClick={item.onClick}
                        tooltip={{ label: item.label }}
                        variant="subtle"
                    ></ActionIcon>
                </div>
            ))}
        </Group>
    );
};

export const FullScreenPlayerControls = Controls;

export const FullScreenPlayerQueue = () => {
    const { openPanels } = useFullScreenPlayerStore();
    const { webAudio } = usePlaybackSettings();
    const visualizerType = useSettingsStore((store) => store.visualizer.type);
    const { table } = useListSettings(ItemListKey.FULL_SCREEN) || {};
    const queueContainerClassName = clsx(styles.queueContainer, styles.panel, {
        [styles.queueContainerFadeTopBottom]: !table?.enableHeader,
    });
    const moduleClassName = clsx(styles.moduleContent, styles.panel);

    const visiblePanels = FULL_SCREEN_PANEL_ORDER.filter(
        (panel) => openPanels.includes(panel) && (panel !== 'visualizer' || webAudio),
    );

    const renderPanel = (panel: FullScreenPlayerPanel) => {
        switch (panel) {
            case 'lyrics':
                return <Lyrics fadeOutNoLyricsMessage={false} />;
            case 'queue':
                return (
                    <PlayQueue
                        enableScrollShadow={false}
                        listKey={ItemListKey.FULL_SCREEN}
                        searchTerm={undefined}
                    />
                );
            case 'related':
                return <FullScreenSimilarSongs />;
            case 'visualizer':
                return (
                    <Suspense fallback={<></>}>
                        {visualizerType === 'butterchurn' ? (
                            <ButterchurnVisualizer />
                        ) : (
                            <AudioMotionAnalyzerVisualizer />
                        )}
                    </Suspense>
                );
        }
    };

    return (
        <div
            className={clsx(styles.gridContainer, 'full-screen-player-queue-container', {
                [styles.gridContainerCollapsed]: visiblePanels.length === 0,
            })}
        >
            <div className={styles.panelStack}>
                <AnimatePresence initial={false}>
                    {visiblePanels.map((panel) => (
                        <motion.div
                            animate="animate"
                            className={
                                panel === 'queue' || panel === 'related'
                                    ? queueContainerClassName
                                    : moduleClassName
                            }
                            exit="exit"
                            initial="initial"
                            key={panel}
                            layout
                            variants={moduleContentVariants}
                        >
                            {renderPanel(panel)}
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>
        </div>
    );
};
