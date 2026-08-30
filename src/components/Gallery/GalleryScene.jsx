import { memo, useCallback, useMemo, useState } from 'react';
import GalleryHall from './GalleryHall';
import LightingRig from './LightingRig';
import GallerySpotlight from './GallerySpotlight';
import RoomFillLight from './RoomFillLight';
import DustParticles from './DustParticles';
import VolumetricRay from './VolumetricRay';
import ArtworkFrame from '../Objects/ArtworkFrame';
import Sculpture from '../Objects/Sculpture';
import DigitalArtPanel from '../Objects/DigitalArtPanel';
import { ROOMS } from '../../lib/roomsConfig';
import { ARTWORKS } from '../../lib/artworksConfig';

const SIDE_WALL_X = 5.68;
const FAR_WALL_OFFSET = 0.15;
const FAR_WALL_PANEL_X = 3.55;
const WALL_TOP_Y = 4.2;
const ART_TOP_GAP = 0.42;
const FRAME_OUTER_PAD = 0.24;
const DIGITAL_OUTER_PAD = 0.07;

const ALL_ARTWORKS = Object.values(ARTWORKS).flat();

const ARTWORK_SLOT_KEYS = [
  'paintings-left',
  'paintings-right',
  'paintings-feature',
  'sculpture-wall',
  'sculpture-side',
  'digital-left',
  'digital-right',
  'digital-feature',
  'photography-left',
  'photography-right',
  'photography-feature',
  'paper-left',
  'paper-right',
  'paper-feature',
  'finale-feature',
];

const featureX = (room) =>
  room.index < ROOMS.length - 1
    ? -room.side * FAR_WALL_PANEL_X
    : 0;

const sideWallPosition = (side, y, z) => [
  side * SIDE_WALL_X,
  y,
  z,
];

const sideWallRotation = (side) => [
  0,
  side < 0
    ? Math.PI / 2
    : -Math.PI / 2,
  0,
];

const farWallPosition = (
  x,
  y,
  zEnd,
  offset = FAR_WALL_OFFSET
) => [
  x,
  y,
  zEnd + offset,
];

const artworkCenterY = (
  height,
  outerPad = FRAME_OUTER_PAD
) =>
  WALL_TOP_Y -
  ART_TOP_GAP -
  (height + outerPad) / 2;

const frameY = (height) =>
  artworkCenterY(
    height,
    FRAME_OUTER_PAD
  );

const digitalY = (height) =>
  artworkCenterY(
    height,
    DIGITAL_OUTER_PAD
  );

function shuffledArtworks() {
  const items = [...ALL_ARTWORKS];

  for (
    let i = items.length - 1;
    i > 0;
    i--
  ) {
    const j = Math.floor(
      Math.random() * (i + 1)
    );

    [items[i], items[j]] =
      [items[j], items[i]];
  }

  return items;
}

function DynamicArtworkFrame({
  artwork,
  slotKey,
  getArtwork,
  cycleArtworks,
  ...props
}) {
  return (
    <ArtworkFrame
      artwork={
        getArtwork(slotKey) ||
        artwork
      }
      onPointerEnter={
        cycleArtworks
      }
      {...props}
    />
  );
}

function DynamicDigitalArtPanel({
  artwork,
  slotKey,
  getArtwork,
  cycleArtworks,
  ...props
}) {
  return (
    <DigitalArtPanel
      artwork={
        getArtwork(slotKey) ||
        artwork
      }
      onPointerEnter={
        cycleArtworks
      }
      {...props}
    />
  );
}

/* =========================================================
   PAINTINGS
   ========================================================= */

function PaintingsRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zCenter,
    zEnd,
  } = room;

  const [
    left,
    right,
    feature,
  ] = ARTWORKS.paintings;

  const fx = featureX(room);

  /*
   * Larger wall pieces.
   *
   * Previously:
   * side = 1.22
   * feature = 2.08
   *
   * These were making the gallery feel empty.
   */
  const sideHeight = 1.95;
  const featureHeight = 2.45;

  return (
    <>
      <DynamicArtworkFrame
        artwork={left}
        slotKey={`${room.id}-left`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={sideWallPosition(
          -1,
          frameY(sideHeight),
          zCenter + 1.05
        )}
        rotation={sideWallRotation(-1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#5a5044"
      />

      <DynamicArtworkFrame
        artwork={right}
        slotKey={`${room.id}-right`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={sideWallPosition(
          1,
          frameY(sideHeight),
          zCenter - 1.05
        )}
        rotation={sideWallRotation(1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#5a5044"
      />

      <DynamicArtworkFrame
        artwork={feature}
        slotKey={`${room.id}-feature`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={farWallPosition(
          fx,
          frameY(featureHeight),
          zEnd
        )}
        height={featureHeight}
        depthFactor={0}
        frameColor="#5a5044"
      />
    </>
  );
}

/* =========================================================
   SCULPTURE
   ========================================================= */

function SculptureRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zStart,
    zCenter,
    zEnd,
  } = room;

  const [
    wallPiece,
    sidePiece,
  ] = ARTWORKS.sculpture;

  const fx = featureX(room);

  const wallHeight = 2.05;
  const sideHeight = 1.75;

  return (
    <>
      <Sculpture
        position={[
          -1.5,
          0,
          zStart - 1.6,
        ]}
        color="#a98c5c"
        scale={0.85}
      />

      <Sculpture
        position={[
          1.6,
          0,
          zEnd + 1.6,
        ]}
        color="#8f8f8f"
        scale={0.72}
        rotationSpeed={-0.04}
      />

      <DynamicArtworkFrame
        artwork={wallPiece}
        slotKey={`${room.id}-wall`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={farWallPosition(
          fx,
          frameY(wallHeight),
          zEnd
        )}
        height={wallHeight}
        depthFactor={0}
        frameColor="#5f574c"
      />

      <DynamicArtworkFrame
        artwork={sidePiece}
        slotKey={`${room.id}-side`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={sideWallPosition(
          -1,
          frameY(sideHeight),
          zCenter
        )}
        rotation={sideWallRotation(-1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#5f574c"
      />

      <GallerySpotlight
        position={[
          -1.5,
          3.9,
          zStart - 1.1,
        ]}
        target={[
          -1.5,
          1.2,
          zStart - 1.6,
        ]}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.55}
        penumbra={1}
      />

      <GallerySpotlight
        position={[
          1.6,
          3.9,
          zEnd + 2.1,
        ]}
        target={[
          1.6,
          1.2,
          zEnd + 1.6,
        ]}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.55}
        penumbra={1}
      />

      <GallerySpotlight
        position={[
          0,
          3.9,
          zCenter,
        ]}
        target={[
          0,
          0.6,
          zCenter,
        ]}
        color={room.lightColor}
        intensity={
          room.lightIntensity * 0.5
        }
        angle={0.65}
        penumbra={1}
      />
    </>
  );
}

/* =========================================================
   DIGITAL
   ========================================================= */

function DigitalRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zCenter,
    zEnd,
  } = room;

  const [
    left,
    right,
    feature,
  ] = ARTWORKS.digital;

  const fx = featureX(room);

  const sideHeight = 1.75;
  const featureHeight = 2.15;

  const featurePosition =
    farWallPosition(
      fx,
      digitalY(featureHeight),
      zEnd
    );

  return (
    <>
      <DynamicDigitalArtPanel
        artwork={left}
        slotKey={`${room.id}-left`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={sideWallPosition(
          -1,
          digitalY(sideHeight),
          zCenter + 0.95
        )}
        rotation={sideWallRotation(-1)}
        height={sideHeight}
        glow={room.accent}
      />

      <DynamicDigitalArtPanel
        artwork={right}
        slotKey={`${room.id}-right`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={sideWallPosition(
          1,
          digitalY(sideHeight),
          zCenter - 0.95
        )}
        rotation={sideWallRotation(1)}
        height={sideHeight}
        glow={room.accent}
      />

      <DynamicDigitalArtPanel
        artwork={feature}
        slotKey={`${room.id}-feature`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={featurePosition}
        height={featureHeight}
        glow={room.accent}
      />

      <GallerySpotlight
        position={[
          fx,
          3.9,
          zEnd + 0.9,
        ]}
        target={featurePosition}
        color={room.lightColor}
        intensity={1.4}
        angle={0.58}
        penumbra={1}
      />
    </>
  );
}

/* =========================================================
   PHOTOGRAPHY
   ========================================================= */

function PhotographyRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zCenter,
    zEnd,
  } = room;

  const [
    left,
    right,
    feature,
  ] = ARTWORKS.photography;

  const fx = featureX(room);

  /*
   * Photography was especially undersized before.
   */
  const sideHeight = 1.7;
  const featureHeight = 2.15;

  const leftPosition =
    sideWallPosition(
      -1,
      frameY(sideHeight),
      zCenter + 1.05
    );

  const rightPosition =
    sideWallPosition(
      1,
      frameY(sideHeight),
      zCenter - 1.05
    );

  const featurePosition =
    farWallPosition(
      fx,
      frameY(featureHeight),
      zEnd
    );

  return (
    <>
      <DynamicArtworkFrame
        artwork={left}
        slotKey={`${room.id}-left`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={leftPosition}
        rotation={sideWallRotation(-1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#514e49"
      />

      <DynamicArtworkFrame
        artwork={right}
        slotKey={`${room.id}-right`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={rightPosition}
        rotation={sideWallRotation(1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#514e49"
      />

      <DynamicArtworkFrame
        artwork={feature}
        slotKey={`${room.id}-feature`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={featurePosition}
        height={featureHeight}
        depthFactor={0}
        frameColor="#514e49"
      />

      <GallerySpotlight
        position={[
          -4.6,
          3.9,
          zCenter + 1.05,
        ]}
        target={leftPosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.5}
        penumbra={0.85}
      />

      <GallerySpotlight
        position={[
          4.6,
          3.9,
          zCenter - 1.05,
        ]}
        target={rightPosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.5}
        penumbra={0.85}
      />

      <GallerySpotlight
        position={[
          fx,
          3.9,
          zEnd + 0.9,
        ]}
        target={featurePosition}
        color={room.lightColor}
        intensity={
          room.lightIntensity + 0.6
        }
        angle={0.48}
        penumbra={0.85}
      />
    </>
  );
}

/* =========================================================
   PAPER
   ========================================================= */

function PaperRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zCenter,
    zEnd,
  } = room;

  const [
    left,
    feature,
    right,
  ] = ARTWORKS.paper;

  const fx = featureX(room);

  const sideHeight = 1.9;
  const featureHeight = 2.2;

  const leftPosition =
    sideWallPosition(
      -1,
      frameY(sideHeight),
      zCenter + 1.05
    );

  const rightPosition =
    sideWallPosition(
      1,
      frameY(sideHeight),
      zCenter - 1.05
    );

  const featurePosition =
    farWallPosition(
      fx,
      frameY(featureHeight),
      zEnd
    );

  return (
    <>
      <DynamicArtworkFrame
        artwork={left}
        slotKey={`${room.id}-left`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={leftPosition}
        rotation={sideWallRotation(-1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#6b5842"
      />

      <DynamicArtworkFrame
        artwork={right}
        slotKey={`${room.id}-right`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={rightPosition}
        rotation={sideWallRotation(1)}
        height={sideHeight}
        depthFactor={0}
        frameColor="#6b5842"
      />

      <DynamicArtworkFrame
        artwork={feature}
        slotKey={`${room.id}-feature`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={featurePosition}
        height={featureHeight}
        depthFactor={0}
        frameColor="#6b5842"
      />

      <GallerySpotlight
        position={[
          -4.7,
          3.9,
          zCenter + 1.05,
        ]}
        target={leftPosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.52}
        penumbra={1}
      />

      <GallerySpotlight
        position={[
          4.7,
          3.9,
          zCenter - 1.05,
        ]}
        target={rightPosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.52}
        penumbra={1}
      />

      <GallerySpotlight
        position={[
          fx,
          3.9,
          zEnd + 1.2,
        ]}
        target={featurePosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.58}
        penumbra={1}
      />
    </>
  );
}

/* =========================================================
   FINALE
   ========================================================= */

function FinaleRoomContent({
  room,
  getArtwork,
  cycleArtworks,
}) {
  const {
    zCenter,
    zEnd,
  } = room;

  const [feature] =
    ARTWORKS.finale;

  const featureHeight = 2.65;

  const featurePosition =
    farWallPosition(
      0,
      frameY(featureHeight),
      zEnd
    );

  return (
    <>
      <DynamicArtworkFrame
        artwork={feature}
        slotKey={`${room.id}-feature`}
        getArtwork={getArtwork}
        cycleArtworks={cycleArtworks}
        position={featurePosition}
        height={featureHeight}
        depthFactor={0}
        frameColor="#6a5b45"
      />

      <GallerySpotlight
        position={[
          0,
          3.9,
          zEnd + 1.3,
        ]}
        target={featurePosition}
        color={room.lightColor}
        intensity={room.lightIntensity}
        angle={0.44}
        penumbra={1}
        distance={11}
      />

      <VolumetricRay
        position={[
          0,
          4,
          zEnd + 1.1,
        ]}
        radius={1.2}
        height={4.2}
        color={room.lightColor}
        opacity={0.03}
      />

      <GallerySpotlight
        position={[
          0,
          3.9,
          zCenter,
        ]}
        target={[
          0,
          0.6,
          zCenter,
        ]}
        color={room.lightColor}
        intensity={
          room.lightIntensity * 0.4
        }
        angle={0.7}
        penumbra={1}
      />
    </>
  );
}

/* =========================================================
   ROOM MAP
   ========================================================= */

const CONTENT_BY_ID = {
  paintings: PaintingsRoomContent,
  sculpture: SculptureRoomContent,
  digital: DigitalRoomContent,
  photography: PhotographyRoomContent,
  paper: PaperRoomContent,
  finale: FinaleRoomContent,
};

function GalleryScene({
  tier = 'high',
  particleCount = 60,
}) {
  const [
    cycleOffset,
    setCycleOffset,
  ] = useState(0);

  const initialArtworks =
    useMemo(
      () => shuffledArtworks(),
      []
    );

  const getArtwork =
    useCallback(
      (slotKey) => {
        const slotIndex =
          ARTWORK_SLOT_KEYS.indexOf(
            slotKey
          );

        if (slotIndex === -1) {
          return null;
        }

        return initialArtworks[
          (slotIndex +
            cycleOffset) %
            initialArtworks.length
        ];
      },
      [
        cycleOffset,
        initialArtworks,
      ]
    );

  const cycleArtworks =
    useCallback(() => {
      setCycleOffset(
        (offset) =>
          (offset + 1) %
          initialArtworks.length
      );
    }, [
      initialArtworks.length,
    ]);

  return (
    <>
      <LightingRig />

      <GalleryHall />

      {ROOMS.map((room) => {
        const Content =
          CONTENT_BY_ID[room.id];

        return (
          <group key={room.id}>
            <RoomFillLight
              position={[
                0,
                2.2,
                room.zCenter,
              ]}
              color={
                room.ambientColor
              }
              intensity={
                room.dark
                  ? 0.8
                  : room.id ===
                    'paintings'
                  ? 1.3
                  : 0.85
              }
              distance={11}
            />

            {Content && (
              <Content
                room={room}
                getArtwork={
                  getArtwork
                }
                cycleArtworks={
                  cycleArtworks
                }
              />
            )}

            <DustParticles
              count={particleCount}
              zStart={room.zStart}
              zEnd={room.zEnd}
              xSpread={
                room.dark
                  ? 3.5
                  : 5.5
              }
              color={
                room.dark
                  ? '#bfe8ff'
                  : '#f4ecd8'
              }
            />
          </group>
        );
      })}

      <fog
        attach="fog"
        args={[
          '#4a443b',
          22,
          62,
        ]}
      />
    </>
  );
}

export default memo(
  GalleryScene
);