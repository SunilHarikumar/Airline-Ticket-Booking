import React, { useRef, useEffect, useContext } from 'react';
import styled, { ThemeContext } from 'styled-components/macro';
import * as THREE from 'three';  // Import THREE namespace
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import globeData from 'data/globe'; // ensure this data is valid
import { useViewportSize } from 'hooks';
import { clean, returnSphericalCoordinates } from 'utils/three';

function Globe({ globeRadius, mapSize, colours, alphas, status, collapsed, ...props }) {
  const viewportSize = useViewportSize();
  const canvasRef = useRef();
  const sceneRef = useRef();
  const rendererRef = useRef();
  const globeElementRef = useRef();
  const animationFrameRef = useRef();
  const { globeColors } = useContext(ThemeContext);

  const cameraRef = useRef({
    object: null,
    controls: null,
  });

  const groupsRef = useRef({
    main: null,
    globe: null,
    globeDots: null,
  });

  useEffect(() => {
    const { width, height } = viewportSize;
    const canvas = canvasRef.current;

    // Initialize scene and renderer
    sceneRef.current = new THREE.Scene();
    rendererRef.current = new THREE.WebGLRenderer({
      canvas: canvas,
      antialias: true,
      alpha: true,
    });

    rendererRef.current.setSize(width, height / 2);
    rendererRef.current.setPixelRatio(window.devicePixelRatio);
    rendererRef.current.setClearColor(0x000000, 0);

    // Set up camera
    cameraRef.current.object = new THREE.PerspectiveCamera(60, width / (height / 2), 1, 10000);
    cameraRef.current.object.position.z = globeRadius * 2.2;

    // Set up orbit controls
    cameraRef.current.controls = new OrbitControls(cameraRef.current.object, canvas);
    cameraRef.current.controls.enableDamping = true;
    cameraRef.current.controls.autoRotate = true;
    cameraRef.current.controls.autoRotateSpeed = 0.5;

    // Initialize scene groups
    groupsRef.current.main = new THREE.Group();
    sceneRef.current.add(groupsRef.current.main);

    // Add globe dots
    const addGlobeDots = () => {
      const geometry = new THREE.BufferGeometry();
      const positions = [];
      const sizes = [];

      // Load texture
      const textureLoader = new THREE.TextureLoader();
      const texture = textureLoader.load('/path/to/dot-texture.png'); // Ensure path is correct
      texture.magFilter = texture.minFilter = THREE.LinearFilter; // Use THREE namespace for filtering

      // Add points to geometry
      for (let i = 0; i < globeData.points.length; i++) {
        const point = globeData.points[i];
        const { x, y, z } = returnSphericalCoordinates(point.x, point.y, mapSize, globeRadius);
        positions.push(x, y, z);
        sizes.push(1); // Default size for points
      }

      geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));

      const material = new THREE.PointsMaterial({
        map: texture,
        size: globeRadius / 120,
        transparent: true,
        depthWrite: false,
      });

      const points = new THREE.Points(geometry, material);
      groupsRef.current.globeDots = points;
      groupsRef.current.main.add(points);
    };

    // Add globe
    const addGlobe = () => {
      const textureLoader = new THREE.TextureLoader();
      const radius = globeRadius - globeRadius * 0.02;
      const geometry = new THREE.SphereGeometry(radius, 64, 64);

      const material = new THREE.MeshBasicMaterial({
        color: globeColors[0],
        transparent: true,
        opacity: alphas.globe,
      });

      const globeMesh = new THREE.Mesh(geometry, material);
      groupsRef.current.globe = new THREE.Group();
      groupsRef.current.globe.add(globeMesh);
      groupsRef.current.main.add(groupsRef.current.globe);

      addGlobeDots();
    };

    // Animation loop
    const animate = () => {
      animationFrameRef.current = requestAnimationFrame(animate);
      cameraRef.current.controls.update();
      rendererRef.current.render(sceneRef.current, cameraRef.current.object);
    };

    addGlobe();
    animate();

    // Cleanup function
    return () => {
      cancelAnimationFrame(animationFrameRef.current);
      rendererRef.current.dispose();
      clean(sceneRef.current);
    };
  }, [alphas.globe, colours.globeDots, globeColors, globeRadius, mapSize]);

  useEffect(() => {
    const { width, height } = viewportSize;
    if (cameraRef.current.object) {
      cameraRef.current.object.aspect = width / (height / 2);
      cameraRef.current.object.updateProjectionMatrix();
      rendererRef.current.setSize(width, height / 2);
    }
  }, [viewportSize]);

  return (
    <GlobeContainer status={status} {...props}>
      <GlobeCanvas viewportSize={viewportSize} ref={canvasRef} collapsed={collapsed} />
    </GlobeContainer>
  );
}

Globe.defaultProps = {
  mapSize: {
    width: 1024,
    height: 512,
  },
  globeRadius: 200,
  colours: {
    globeDots: 'rgb(255, 255, 255)',
  },
  alphas: {
    globe: 0.4,
  },
};

const GlobeContainer = styled.div`
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
  opacity: ${(props) => (props.status === 'exiting' ? 0 : 1)};
  transition: opacity 0.4s ease;
`;

const GlobeCanvas = styled.canvas.attrs(({ viewportSize, collapsed }) => ({
  style: {
    transform: collapsed
      ? `translate3d(0, ${viewportSize.height * 0.1}px, 0)`
      : `translate3d(0, ${viewportSize.height / 4 + viewportSize.height * 0.05}px, 0)`,
  },
}))`
  display: block;
  transition: transform 0.6s ${(props) => props.theme.curveFastoutSlowin};

  &:focus {
    outline: none;
  }
`;

export default Globe;
