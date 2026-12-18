import {
    useFullScreenPlayerStore,
    usePlaybackSettings,
    useShowVisualizerInSidebar,
} from '/@/renderer/store';

export function useIsLocalVisualizerSurfaceVisible(): boolean {
    const { webAudio: webAudioEnabled } = usePlaybackSettings();
    const showVisualizerInSidebar = useShowVisualizerInSidebar();
    const { expanded, openPanels, visualizerExpanded } = useFullScreenPlayerStore();

    const sidebarVisualizer = showVisualizerInSidebar && webAudioEnabled;
    const fullScreenPlayerVisualizerTab =
        expanded && openPanels.includes('visualizer') && webAudioEnabled;
    const fullScreenVisualizerOverlay = visualizerExpanded && webAudioEnabled;

    return sidebarVisualizer || fullScreenPlayerVisualizerTab || fullScreenVisualizerOverlay;
}
