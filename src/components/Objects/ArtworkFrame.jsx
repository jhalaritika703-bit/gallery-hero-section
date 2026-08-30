import { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import { useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { useScrollStore } from '../../lib/scrollStore';

/**
 * ArtworkFrame
 * ------------
 * A museum-style framed artwork.
 *
 * The artwork fits inside the maximum width/height supplied by the room
 * layout while preserving its original aspect ratio.
 *
 * The actual artwork size changes according to its aspect ratio, but the
 * frame, mount and plaque all scale with it.
 */

export default function ArtworkFrame({
  artwork,
  position = [0, 1.5, 0],
  rotation = [0, 0, 0],

  // Fallback preferred height.
  height = 1.35,

  // Bounding box supplied by frameSizing.js / GalleryScene.
  maxWidth,
  maxHeight,

  depthFactor = 0.15,
  frameColor = '#4b443b',
  mountColor = '#efe9dc',
  onPointerEnter,
}) {
  const groupRef = useRef();

  const progress = useScrollStore((s) => s.progress);

  const basePos = useMemo(
    () => new THREE.Vector3(...position),
    [position]
  );

  const texture = useTexture(artwork.src);

  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 16;

  /**
   * Get the real image aspect ratio.
   */
  const textureAspect = useMemo(() => {
    const image = texture.image;

    const imageWidth =
      image?.naturalWidth ||
      image?.videoWidth ||
      image?.width;

    const imageHeight =
      image?.naturalHeight ||
      image?.videoHeight ||
      image?.height;

    return imageWidth && imageHeight
      ? imageWidth / imageHeight
      : artwork.aspect || 1;
  }, [texture.image, artwork.aspect]);

  /**
   * ------------------------------------------------------------
   * ARTWORK SIZE
   * ------------------------------------------------------------
   *
   * The image fills as much of its allowed wall slot as possible.
   *
   * Example:
   *
   * Portrait:
   *   limited mainly by height
   *
   * Landscape:
   *   limited mainly by width
   *
   * Square:
   *   naturally fills both dimensions more evenly.
   */

  const safeAspect =
    Number.isFinite(textureAspect) && textureAspect > 0
      ? textureAspect
      : 1;

  const safeMaxHeight =
    Number.isFinite(maxHeight)
      ? maxHeight
      : height;

  const safeMaxWidth =
    Number.isFinite(maxWidth)
      ? maxWidth
      : safeMaxHeight * safeAspect;

  let w = safeMaxWidth;
  let h = w / safeAspect;

  // If filling the available width makes the image too tall,
  // use the maximum height instead.
  if (h > safeMaxHeight) {
    h = safeMaxHeight;
    w = h * safeAspect;
  }

  /**
   * Museum plaque texture.
   */
  const plaqueTexture = useMemo(() => {
    const canvas = document.createElement('canvas');

    canvas.width = 960;
    canvas.height = 285;

    const ctx = canvas.getContext('2d');

    ctx.fillStyle = '#f2ede0';
    ctx.fillRect(0, 0, 960, 285);

    ctx.strokeStyle = 'rgba(42,37,29,0.18)';
    ctx.lineWidth = 7;
    ctx.strokeRect(15, 15, 930, 255);

    ctx.textAlign = 'center';

    /*
     * Title
     */
    ctx.fillStyle = '#2a251d';

    let titleSize = 60;

    do {
      ctx.font = `500 ${titleSize}px Georgia, serif`;
      titleSize -= 3;
    } while (
      ctx.measureText(artwork.title).width > 858 &&
      titleSize > 27
    );

    ctx.fillText(
      artwork.title,
      480,
      100
    );

    /*
     * Artist
     */
    ctx.font =
      'italic 300 46px Georgia, serif';

    ctx.fillStyle = '#5c5445';

    ctx.fillText(
      artwork.artist,
      480,
      174
    );

    /*
     * Medium
     */
    ctx.font =
      '300 37px Arial, sans-serif';

    ctx.fillStyle = '#8a8172';

    ctx.fillText(
      artwork.medium,
      480,
      231
    );

    const tex =
      new THREE.CanvasTexture(canvas);

    tex.colorSpace =
      THREE.SRGBColorSpace;

    tex.anisotropy = 8;

    return tex;
  }, [
    artwork.title,
    artwork.artist,
    artwork.medium,
  ]);

  /**
   * Scroll parallax + subtle floating movement.
   *
   * This is unchanged in behaviour so it does not interfere with
   * your existing scroll, cursor or keyboard navigation.
   */
  useFrame((state, delta) => {
    if (!groupRef.current) return;

    const offset =
      progress * depthFactor * 2.0;

    const targetZ =
      basePos.z + offset;

    groupRef.current.position.z =
      THREE.MathUtils.damp(
        groupRef.current.position.z,
        targetZ,
        2.5,
        delta
      );

    groupRef.current.position.y =
      THREE.MathUtils.damp(
        groupRef.current.position.y,
        basePos.y +
          Math.sin(
            state.clock.elapsedTime * 0.4 +
              basePos.x
          ) *
            0.015,
        2,
        delta
      );
  });

  /**
   * Frame dimensions.
   *
   * These scale with the ACTUAL artwork size, not with the maximum
   * available slot.
   */

  const mount =
    THREE.MathUtils.clamp(
      Math.min(w, h) * 0.065,
      0.055,
      0.12
    );

  const lip =
    THREE.MathUtils.clamp(
      Math.min(w, h) * 0.035,
      0.03,
      0.06
    );

  /*
   * Thin brass reveal between the artwork and mount.
   */
  const fillet = 0.012;

  /**
   * Outer frame dimensions.
   */
  const outerW =
    w + (mount + lip) * 2;

  const outerH =
    h + (mount + lip) * 2;

  return (
    <group
      ref={groupRef}
      position={position}
      rotation={rotation}
      onPointerEnter={onPointerEnter}
    >
      {/* Wide soft shadow */}
      <mesh
        position={[
          0.07,
          -0.07,
          -0.008,
        ]}
        receiveShadow
      >
        <planeGeometry
          args={[
            outerW + 0.12,
            outerH + 0.12,
          ]}
        />

        <meshBasicMaterial
          color="#151109"
          transparent
          opacity={0.13}
          depthWrite={false}
        />
      </mesh>

      {/* Tight contact shadow */}
      <mesh
        position={[
          0.035,
          -0.035,
          -0.006,
        ]}
        receiveShadow
      >
        <planeGeometry
          args={[
            outerW + 0.045,
            outerH + 0.045,
          ]}
        />

        <meshBasicMaterial
          color="#1e1a14"
          transparent
          opacity={0.22}
          depthWrite={false}
        />
      </mesh>

      {/* Outer wood frame */}
      <mesh
        castShadow
        receiveShadow
      >
        <boxGeometry
          args={[
            outerW,
            outerH,
            0.06,
          ]}
        />

        <meshStandardMaterial
          color={frameColor}
          roughness={0.55}
          metalness={0.2}
        />
      </mesh>

      {/* Dark inner bevel */}
      <mesh
        position={[
          0,
          0,
          0.0305,
        ]}
      >
        <planeGeometry
          args={[
            w + mount * 2 + 0.014,
            h + mount * 2 + 0.014,
          ]}
        />

        <meshBasicMaterial
          color="#171310"
          transparent
          opacity={0.28}
        />
      </mesh>

      {/* Museum mount */}
      <mesh
        position={[
          0,
          0,
          0.032,
        ]}
      >
        <planeGeometry
          args={[
            w + mount * 2,
            h + mount * 2,
          ]}
        />

        <meshStandardMaterial
          color={mountColor}
          roughness={0.95}
          metalness={0}
        />
      </mesh>

      {/* Brass fillet */}
      <mesh
        position={[
          0,
          0,
          0.0328,
        ]}
      >
        <planeGeometry
          args={[
            w + fillet * 2,
            h + fillet * 2,
          ]}
        />

        <meshStandardMaterial
          color="#b6924f"
          roughness={0.35}
          metalness={0.55}
        />
      </mesh>

      {/* Inner shadow */}
      <mesh
        position={[
          0,
          0,
          0.033,
        ]}
      >
        <planeGeometry
          args={[
            w + 0.01,
            h + 0.01,
          ]}
        />

        <meshBasicMaterial
          color="#231f19"
          transparent
          opacity={0.1}
        />
      </mesh>

      {/* Actual artwork */}
      <mesh
        position={[
          0,
          0,
          0.034,
        ]}
      >
        <planeGeometry
          args={[
            w,
            h,
          ]}
        />

        <meshStandardMaterial
          map={texture}
          roughness={0.85}
          metalness={0}
        />
      </mesh>

      {/* Museum plaque */}
      {(() => {
        const plaqueW =
          THREE.MathUtils.clamp(
            w * 0.58,
            0.5,
            1.05
          );

        const plaqueH =
          plaqueW * (285 / 960);

        return (
          <group
            position={[
              0,
              -outerH / 2 -
                plaqueH / 2 -
                0.14,
              0.032,
            ]}
          >
            {/* Plaque shadow */}
            <mesh
              position={[
                0.012,
                -0.012,
                -0.001,
              ]}
            >
              <planeGeometry
                args={[
                  plaqueW + 0.02,
                  plaqueH + 0.02,
                ]}
              />

              <meshBasicMaterial
                color="#171310"
                transparent
                opacity={0.14}
                depthWrite={false}
              />
            </mesh>

            {/* Plaque */}
            <mesh>
              <planeGeometry
                args={[
                  plaqueW,
                  plaqueH,
                ]}
              />

              <meshStandardMaterial
                map={plaqueTexture}
                roughness={0.65}
              />
            </mesh>
          </group>
        );
      })()}
    </group>
  );
}