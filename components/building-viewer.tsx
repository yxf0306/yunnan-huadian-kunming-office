'use client';

import Image from 'next/image';
import { Suspense, useEffect, useRef, useState } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { ContactShadows, OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  Building2,
  Check,
  Crosshair,
  Download,
  Eye,
  ImageIcon,
  LoaderCircle,
  Move3D,
  Ruler,
  Rotate3D,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { OfficeBuilding } from '@/components/office-building';
import {
  DimensionOverlay,
  type CameraView,
} from '@/components/dimension-overlay';

const cameraViews = {
  front: { position: [0, 12, 60] as const, target: [0, 9, 0] as const },
  left: { position: [-36, 15, 49] as const, target: [0, 8.5, 0] as const },
  right: { position: [36, 15, 49] as const, target: [0, 8.5, 0] as const },
  entry: { position: [0, 7.4, 34] as const, target: [0, 4.4, 10] as const },
};

function CameraController({
  view,
  autoRotate,
  resetToken,
}: {
  view: CameraView;
  autoRotate: boolean;
  resetToken: number;
}) {
  const { camera } = useThree();
  const controls = useRef<OrbitControlsImpl>(null);

  useEffect(() => {
    const next = cameraViews[view];
    camera.position.set(next.position[0], next.position[1], next.position[2]);
    controls.current?.target.set(
      next.target[0],
      next.target[1],
      next.target[2],
    );
    controls.current?.update();
  }, [camera, resetToken, view]);

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enablePan={false}
      minDistance={24}
      maxDistance={84}
      minPolarAngle={0.72}
      maxPolarAngle={1.48}
      minAzimuthAngle={-1.08}
      maxAzimuthAngle={1.08}
      target={[0, 9, 0]}
      dampingFactor={0.07}
      enableDamping
      autoRotate={autoRotate}
      autoRotateSpeed={0.48}
    />
  );
}

function Scene({
  view,
  autoRotate,
  showDimensions,
  resetToken,
  modelRef,
}: {
  view: CameraView;
  autoRotate: boolean;
  showDimensions: boolean;
  resetToken: number;
  modelRef: React.RefObject<THREE.Group | null>;
}) {
  return (
    <>
      <color attach="background" args={['#d9e5e8']} />
      <fog attach="fog" args={['#d9e5e8', 72, 145]} />
      <ambientLight intensity={1.45} />
      <hemisphereLight args={['#f4fbff', '#7f806f', 1.55]} />
      <directionalLight
        position={[-18, 36, 28]}
        intensity={2.6}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-left={-40}
        shadow-camera-right={40}
        shadow-camera-top={36}
        shadow-camera-bottom={-22}
      />

      <Suspense fallback={null}>
        <OfficeBuilding ref={modelRef} />
        <DimensionOverlay visible={showDimensions} view={view} />
      </Suspense>

      <mesh
        position={[0, -0.11, 10]}
        receiveShadow
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[96, 86]} />
        <meshStandardMaterial color="#c8c6c0" roughness={0.96} />
      </mesh>
      <gridHelper
        args={[86, 43, '#afb2ad', '#bcc0bb']}
        position={[0, 0.02, 10]}
      />
      <ContactShadows
        position={[0, 0.03, 4]}
        opacity={0.38}
        scale={74}
        blur={2.5}
        far={34}
      />
      <CameraController
        view={view}
        autoRotate={autoRotate}
        resetToken={resetToken}
      />
    </>
  );
}

export function BuildingViewer() {
  const [view, setView] = useState<CameraView>('front');
  const [autoRotate, setAutoRotate] = useState(false);
  const [showDimensions, setShowDimensions] = useState(false);
  const [resetToken, setResetToken] = useState(0);
  const [ready, setReady] = useState(false);
  const [exportState, setExportState] = useState<
    'idle' | 'exporting' | 'done' | 'error'
  >('idle');
  const modelRef = useRef<THREE.Group>(null);

  const chooseView = (nextView: CameraView) => {
    setView(nextView);
    setAutoRotate(false);
    setResetToken((value) => value + 1);
  };

  const toggleAutoRotate = () => {
    const nextValue = !autoRotate;
    setAutoRotate(nextValue);
    if (nextValue) setShowDimensions(false);
  };

  const toggleDimensions = () => {
    const nextValue = !showDimensions;
    setShowDimensions(nextValue);
    if (nextValue) setAutoRotate(false);
  };

  const downloadGlb = async () => {
    if (!modelRef.current || exportState === 'exporting') return;
    setExportState('exporting');

    try {
      const { GLTFExporter } =
        await import('three/examples/jsm/exporters/GLTFExporter.js');
      const exporter = new GLTFExporter();
      const exportRoot = modelRef.current.clone(true);
      exportRoot.name = 'YunnanHuadianKunmingOffice';
      exportRoot.updateMatrixWorld(true);

      const arrayBuffer = await new Promise<ArrayBuffer>((resolve, reject) => {
        exporter.parse(
          exportRoot,
          (result) => {
            if (result instanceof ArrayBuffer) resolve(result);
            else
              reject(new Error('GLB exporter returned JSON instead of binary'));
          },
          reject,
          {
            binary: true,
            onlyVisible: true,
            maxTextureSize: 2048,
          },
        );
      });

      const { GLTFLoader } =
        await import('three/examples/jsm/loaders/GLTFLoader.js');
      await new Promise<void>((resolve, reject) => {
        new GLTFLoader().parse(
          arrayBuffer,
          '',
          (parsed) => {
            const bounds = new THREE.Box3().setFromObject(parsed.scene);
            if (bounds.isEmpty()) {
              reject(new Error('Exported GLB has an empty bounding box'));
              return;
            }
            resolve();
          },
          reject,
        );
      });

      const blob = new Blob([arrayBuffer], { type: 'model/gltf-binary' });
      const href = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = href;
      anchor.download = 'yunnan-huadian-kunming-office.glb';
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(href);
      setExportState('done');
      window.setTimeout(() => setExportState('idle'), 2600);
    } catch (error) {
      console.error(error);
      setExportState('error');
      window.setTimeout(() => setExportState('idle'), 3800);
    }
  };

  return (
    <main className="viewer-shell">
      <div className="canvas-layer" aria-label="办公楼三维模型交互视图">
        <Canvas
          shadows
          dpr={[1, 1.65]}
          camera={{ position: [0, 12, 60], fov: 34, near: 0.1, far: 220 }}
          gl={{ antialias: true, alpha: false }}
          fallback={
            <div className="webgl-fallback" role="alert">
              当前浏览器未启用 WebGL，无法显示三维模型。
            </div>
          }
          onCreated={({ gl }) => {
            gl.toneMapping = THREE.ACESFilmicToneMapping;
            gl.toneMappingExposure = 1.02;
            window.requestAnimationFrame(() => setReady(true));
          }}
        >
          <Scene
            view={view}
            autoRotate={autoRotate}
            showDimensions={showDimensions}
            resetToken={resetToken}
            modelRef={modelRef}
          />
        </Canvas>
      </div>

      {!ready && (
        <output className="loading-card" aria-live="polite">
          <LoaderCircle className="animate-spin" aria-hidden="true" />
          <span>正在装配建筑模型</span>
        </output>
      )}

      <header className="viewer-header">
        <div className="brand-lockup">
          <span className="brand-mark" aria-hidden="true">
            <Building2 />
          </span>
          <div>
            <p className="eyebrow">ARCHITECTURAL DIGITAL TWIN</p>
            <h1>云南华电昆明发电有限公司办公楼</h1>
          </div>
        </div>
        <div className="accuracy-badge">
          <Crosshair aria-hidden="true" />
          <span>正面依据实拍 · 侧后体块推定</span>
        </div>
      </header>

      <div className="action-rail" aria-label="模型工具">
        <Dialog>
          <DialogTrigger
            render={
              <Button variant="outline" size="sm">
                <ImageIcon aria-hidden="true" />
                效果图
              </Button>
            }
          />
          <DialogContent className="concept-dialog" showCloseButton>
            <DialogHeader className="concept-copy">
              <DialogTitle>正面洁净效果图</DialogTitle>
              <DialogDescription>
                根据现场实拍与门庭结构说明整理，呈现前置全宽弧形门庭与上部反向弧形玻璃体。
              </DialogDescription>
            </DialogHeader>
            <div className="concept-frame">
              <Image
                src="/assets/front-concept-v3.png"
                alt="云南华电昆明发电有限公司办公楼正面洁净效果图"
                width={1672}
                height={941}
                sizes="(max-width: 900px) 94vw, 1180px"
                priority
              />
            </div>
            <div className="source-strip">
              <Eye aria-hidden="true" />
              <span>
                实拍为立面主依据；公开资料仅用于核对企业位置与环境语境。
              </span>
              <a
                href="https://hdyn.chd.com.cn/webfront/webpage/web/contentList/channelId/60ec7f79abd948959eacbc903d754e2d/pageNo/1"
                target="_blank"
                rel="noreferrer"
              >
                公司简介
              </a>
              <a
                href="https://www.openstreetmap.org/way/486354766"
                target="_blank"
                rel="noreferrer"
              >
                厂区位置
              </a>
            </div>
          </DialogContent>
        </Dialog>

        <Button
          variant={autoRotate ? 'default' : 'outline'}
          size="sm"
          aria-pressed={autoRotate}
          onClick={toggleAutoRotate}
        >
          <Rotate3D aria-hidden="true" />
          巡览
        </Button>

        <Button
          variant={showDimensions ? 'default' : 'outline'}
          size="sm"
          aria-pressed={showDimensions}
          onClick={toggleDimensions}
        >
          <Ruler aria-hidden="true" />
          尺寸
        </Button>

        <Button
          variant="default"
          size="sm"
          onClick={downloadGlb}
          disabled={exportState === 'exporting'}
        >
          {exportState === 'exporting' ? (
            <LoaderCircle className="animate-spin" aria-hidden="true" />
          ) : exportState === 'done' ? (
            <Check aria-hidden="true" />
          ) : (
            <Download aria-hidden="true" />
          )}
          {exportState === 'exporting'
            ? '正在导出'
            : exportState === 'done'
              ? '已下载'
              : '下载 GLB'}
        </Button>
        {exportState === 'error' && (
          <output className="export-error" aria-live="polite">
            导出失败，请重试
          </output>
        )}
      </div>

      {showDimensions && (
        <output className="dimension-legend" aria-live="polite">
          <Ruler aria-hidden="true" />
          <span>模型估算尺寸</span>
          <span aria-hidden="true">·</span>
          <span>单位 m</span>
        </output>
      )}

      {!showDimensions && (
        <div className="viewer-hint" aria-hidden="true">
          <Move3D />
          拖动旋转 · 滚轮缩放
        </div>
      )}

      <nav className="camera-dock" aria-label="镜头视角">
        {(
          [
            ['front', '正面'],
            ['left', '左前'],
            ['right', '右前'],
            ['entry', '入口'],
          ] as const
        ).map(([key, label]) => (
          <Button
            key={key}
            variant={view === key ? 'default' : 'ghost'}
            size="sm"
            aria-pressed={view === key}
            onClick={() => chooseView(key)}
          >
            {label}
          </Button>
        ))}
      </nav>

      <footer className="viewer-footer">
        <span>视觉还原模型</span>
        <span aria-hidden="true">/</span>
        <span>非测绘及施工用途</span>
      </footer>
    </main>
  );
}
