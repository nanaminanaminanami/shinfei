import { useSuspenseQuery } from '@tanstack/react-query';
import { Suspense, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { api } from '/@/renderer/api';
import { SingleFeatureCarousel } from '/@/renderer/components/feature-carousel/single-feature-carousel';
import { useGridCarouselContainerQuery } from '/@/renderer/components/grid-carousel/grid-carousel-v2';
import { AlbumInfiniteCarousel } from '/@/renderer/features/albums/components/album-infinite-carousel';
import { genresQueries } from '/@/renderer/features/genres/api/genres-api';
import { homeQueries } from '/@/renderer/features/home/api/home-api';
import { useCurrentServerId } from '/@/renderer/store';
import { ActionIcon } from '/@/shared/components/action-icon/action-icon';
import { Group } from '/@/shared/components/group/group';
import { Spinner } from '/@/shared/components/spinner/spinner';
import { Stack } from '/@/shared/components/stack/stack';
import { TextTitle } from '/@/shared/components/text-title/text-title';
import { AlbumListSort, Genre, GenreListSort, SortOrder } from '/@/shared/types/domain-types';

// A genre played in the last RECENT_ALBUM_COUNT albums gets this much extra weight per album.
const RECENT_ALBUM_COUNT = 50;
const RECENT_WEIGHT = 4;

const pickGenre = (genres: Genre[], recentCounts: Map<string, number>, excludeId?: string) => {
    const pool = genres.filter((g) => g.id !== excludeId);
    if (pool.length === 0) return genres[0];

    const weights = pool.map((g) => 1 + RECENT_WEIGHT * (recentCounts.get(g.name) ?? 0));
    let roll = Math.random() * weights.reduce((a, b) => a + b, 0);

    for (let i = 0; i < pool.length; i++) {
        roll -= weights[i];
        if (roll <= 0) return pool[i];
    }

    return pool[pool.length - 1];
};

interface GenreMoodPickerProps {
    containerQuery: ReturnType<typeof useGridCarouselContainerQuery>;
}

export const GenreMoodPicker = ({ containerQuery }: GenreMoodPickerProps) => {
    const { t } = useTranslation();
    const serverId = useCurrentServerId();

    const { data: genreList } = useSuspenseQuery(
        genresQueries.list({
            query: {
                limit: -1,
                sortBy: GenreListSort.NAME,
                sortOrder: SortOrder.ASC,
                startIndex: 0,
            },
            serverId,
        }),
    );

    const { data: recent } = useSuspenseQuery(
        homeQueries.recentlyPlayed({
            query: { limit: RECENT_ALBUM_COUNT, sortOrder: SortOrder.DESC },
            serverId,
        }),
    );

    const genres = genreList.items.filter((g) => g.albumCount !== 0);

    const recentCounts = new Map<string, number>();
    for (const album of recent.items) {
        if (!album.lastPlayedAt) continue;
        for (const g of album.genres) {
            recentCounts.set(g.name, (recentCounts.get(g.name) ?? 0) + 1);
        }
    }

    // Keep the pick here, outside the Suspense boundary: a component that suspends
    // before mounting loses its state, which would re-roll until a cached genre won.
    const [pick, setPick] = useState(() => ({
        genre: pickGenre(genres, recentCounts),
        seed: Math.random(),
    }));
    const { genre } = pick;

    if (!genre) return null;

    const reroll = () =>
        setPick({ genre: pickGenre(genres, recentCounts, genre.id), seed: Math.random() });

    return (
        <Stack gap="md">
            <Group gap="xs">
                <TextTitle fw={700} isNoSelect order={2}>
                    {t('page.home.genreMood', { genre: genre.name })}
                </TextTitle>
                <ActionIcon
                    icon="mediaShuffle"
                    iconProps={{ size: 'md' }}
                    onClick={reroll}
                    size="md"
                    tooltip={{ label: t('page.home.genreMoodReroll') }}
                    variant="subtle"
                />
            </Group>
            <Suspense fallback={<Spinner container />}>
                <GenrePickAlbums
                    containerQuery={containerQuery}
                    genre={genre}
                    key={pick.seed}
                    seed={pick.seed}
                />
            </Suspense>
        </Stack>
    );
};

interface GenrePickAlbumsProps extends GenreMoodPickerProps {
    genre: Genre;
    seed: number;
}

const GenrePickAlbums = ({ containerQuery, genre, seed }: GenrePickAlbumsProps) => {
    const { t } = useTranslation();
    const serverId = useCurrentServerId();

    const { data: hero } = useSuspenseQuery({
        queryFn: ({ signal }) =>
            api.controller.getAlbumList({
                apiClientProps: { serverId, signal },
                query: {
                    genreIds: [genre.id],
                    limit: 1,
                    sortBy: AlbumListSort.RANDOM,
                    sortOrder: SortOrder.ASC,
                    startIndex: 0,
                },
            }),
        queryKey: [serverId, 'home', 'genre-mood-picker', genre.id, seed],
    });

    if (!hero.items.length) return null;

    return (
        <Stack gap="md">
            <SingleFeatureCarousel data={hero.items} />
            <AlbumInfiniteCarousel
                containerQuery={containerQuery}
                excludeIds={[hero.items[0].id]}
                query={{ genreIds: [genre.id] }}
                queryKey={['home', 'genre-mood-picker', 'more', genre.id, seed] as const}
                rowCount={1}
                sortBy={AlbumListSort.RANDOM}
                sortOrder={SortOrder.ASC}
                title={t('page.home.genreMoodMore', { genre: genre.name })}
            />
        </Stack>
    );
};
