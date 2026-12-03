/*
 * Patthar se Processor Tak, in 3D.
 * As the visitor scrolls the story section, a rock is refined into a silicon
 * crystal, sliced into a wafer, printed into a die and packaged as a processor.
 * The finished die's blocks are Ahmad's roles: point at one to read about it.
 *
 * Build: see tools/3d/README.md (bundled with esbuild into js/chip3d.js).
 */
import {
    ACESFilmicToneMapping,
    BoxGeometry,
    CanvasTexture,
    Color,
    CylinderGeometry,
    DirectionalLight,
    Group,
    IcosahedronGeometry,
    LatheGeometry,
    Mesh,
    MeshBasicMaterial,
    MeshPhysicalMaterial,
    MeshStandardMaterial,
    PerspectiveCamera,
    PlaneGeometry,
    PMREMGenerator,
    Raycaster,
    Scene,
    SRGBColorSpace,
    Vector2,
    Vector3,
    WebGLRenderer,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const TEAL = 0x27a2a7;
const STAGES = 5; // 0 hero/rock, 1 rock, 2 silicon, 3 wafer, 4 die, 5 processor

// Die blocks in the 480 x 480 artwork space (same as the flat SVG chip).
// The texture is cropped to the die edge: artwork x/y 20..460.
const CROP = 20;
const SPAN = 440;
const BLOCKS = {
    software: [64, 64, 200, 140],
    ai: [276, 64, 140, 140],
    cache: [64, 216, 232, 96],
    security: [308, 216, 108, 96],
    media: [64, 324, 150, 92],
    cloud: [226, 324, 190, 92],
};
const DOODLE = [428, 428, 32, 32];

const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = (t) => t * t * (3 - 2 * t);
const seg = (s, a, b) => smooth(clamp((s - a) / (b - a)));
const lerp = (a, b, t) => a + (b - a) * t;

// Hold each stage for a moment, then move through the transition.
const dwell = (s) => {
    const i = Math.floor(s);
    const f = s - i;
    return Math.min(STAGES, i + smooth(clamp((f - 0.16) / 0.68)));
};

function noise3(x, y, z) {
    return (
        Math.sin(x * 1.9 + 1.7) * Math.cos(y * 2.3 + 0.5) * Math.sin(z * 1.6 + 2.9) +
        0.5 * Math.sin(x * 3.7 + y * 2.9 + 0.3) * Math.cos(z * 3.1 + 1.1) +
        0.25 * Math.sin(x * 6.1 + z * 5.3 + y * 4.7)
    ) / 1.75;
}

function canvasTexture(size, draw) {
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const ctx = c.getContext('2d');
    draw(ctx, size);
    const tex = new CanvasTexture(c);
    tex.colorSpace = SRGBColorSpace;
    return { tex, ctx, canvas: c };
}

/* ---------- textures ---------- */

function makeWaferTexture() {
    return canvasTexture(1024, (ctx, n) => {
        ctx.fillStyle = '#7f8c9a';
        ctx.fillRect(0, 0, n, n);
        const pitch = n / 15;
        const R = n * 0.47;
        const c = n / 2;
        for (let j = -8; j <= 8; j++) {
            for (let i = -8; i <= 8; i++) {
                const x0 = c + (i - 0.5) * pitch;
                const y0 = c + (j - 0.5) * pitch;
                const corners = [
                    [x0, y0], [x0 + pitch, y0], [x0, y0 + pitch], [x0 + pitch, y0 + pitch],
                ];
                if (!corners.every(([x, y]) => Math.hypot(x - c, y - c) < R)) continue;
                const shade = 168 + ((i * 7 + j * 13) & 15);
                ctx.fillStyle = `rgb(${shade - 18},${shade - 6},${shade + 6})`;
                ctx.fillRect(x0 + 3, y0 + 3, pitch - 6, pitch - 6);
                // a little circuitry in every die
                ctx.fillStyle = 'rgba(255,255,255,0.28)';
                ctx.fillRect(x0 + 8, y0 + 8, pitch * 0.42, pitch * 0.3);
                ctx.fillStyle = 'rgba(20,40,60,0.18)';
                ctx.fillRect(x0 + pitch * 0.55, y0 + 8, pitch * 0.33, pitch * 0.3);
                ctx.fillRect(x0 + 8, y0 + pitch * 0.5, pitch * 0.78, pitch * 0.12);
                ctx.fillStyle = 'rgba(255,255,255,0.18)';
                ctx.fillRect(x0 + 8, y0 + pitch * 0.68, pitch * 0.5, pitch * 0.18);
                if (i === 0 && j === 0) {
                    ctx.strokeStyle = '#27a2a7';
                    ctx.lineWidth = 5;
                    ctx.strokeRect(x0 + 3, y0 + 3, pitch - 6, pitch - 6);
                }
            }
        }
        // the flat edge (notch) and a faint edge ring
        ctx.strokeStyle = 'rgba(255,255,255,0.35)';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(c, c, R + 10, 0, Math.PI * 2);
        ctx.stroke();
    });
}

function makeSubstrateTexture() {
    return canvasTexture(1024, (ctx, n) => {
        ctx.fillStyle = '#1d5e5b';
        ctx.fillRect(0, 0, n, n);
        // traces fanning out from under the die
        ctx.strokeStyle = 'rgba(120, 210, 200, 0.22)';
        ctx.lineWidth = 3;
        for (let k = 0; k < 28; k++) {
            const a = (k / 28) * Math.PI * 2;
            ctx.beginPath();
            ctx.moveTo(n / 2 + Math.cos(a) * 250, n / 2 + Math.sin(a) * 250);
            ctx.lineTo(n / 2 + Math.cos(a) * 420, n / 2 + Math.sin(a) * 420);
            ctx.stroke();
        }
        // gold pads around the edge
        ctx.fillStyle = '#d2a64a';
        const pads = 20;
        for (let k = 0; k < pads; k++) {
            const p = 80 + (k * (n - 160)) / (pads - 1);
            ctx.fillRect(p - 9, 26, 18, 30);
            ctx.fillRect(p - 9, n - 56, 18, 30);
            ctx.fillRect(26, p - 9, 30, 18);
            ctx.fillRect(n - 56, p - 9, 30, 18);
        }
        // a pin-one marker
        ctx.fillStyle = '#e9edea';
        ctx.beginPath();
        ctx.arc(90, 90, 14, 0, Math.PI * 2);
        ctx.fill();
    });
}

function makeShadowTexture() {
    return canvasTexture(256, (ctx, n) => {
        const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
        g.addColorStop(0, 'rgba(15, 40, 45, 0.22)');
        g.addColorStop(1, 'rgba(15, 40, 45, 0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, n, n);
    });
}

/* ---------- geometry ---------- */

function makeRockGeometry() {
    const g = new IcosahedronGeometry(1, 2);
    const pos = g.attributes.position;
    const v = new Vector3();
    for (let i = 0; i < pos.count; i++) {
        v.fromBufferAttribute(pos, i);
        const k = 1 + noise3(v.x * 1.4, v.y * 1.4, v.z * 1.4) * 0.3;
        v.multiplyScalar(k);
        v.y *= 0.8;
        pos.setXYZ(i, v.x, v.y, v.z);
    }
    g.computeVertexNormals();
    return g;
}

function makeIngotGeometry() {
    // A Czochralski boule: seed neck, shoulder, body, tail.
    const profile = [
        [0, 1.3], [0.05, 1.3], [0.05, 1.08], [0.2, 0.98], [0.42, 0.82], [0.5, 0.66],
        [0.5, -0.86], [0.44, -1.0], [0.26, -1.16], [0.08, -1.24], [0, -1.25],
    ].map(([r, y]) => new Vector2(r, y));
    return new LatheGeometry(profile, 96);
}

/* ---------- the scene ---------- */

function start(story, canvas) {
    let renderer;
    try {
        renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    } catch (err) {
        document.documentElement.classList.add('flat-story');
        return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.05;

    const scene = new Scene();
    const pmrem = new PMREMGenerator(renderer);
    const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envMap;

    const camera = new PerspectiveCamera(32, 1, 0.1, 100);
    camera.position.set(0, 0.55, 6.4);
    camera.lookAt(0, 0, 0);

    const key = new DirectionalLight(0xffffff, 1.4);
    key.position.set(3, 5, 4);
    scene.add(key);
    const rim = new DirectionalLight(TEAL, 1.1);
    rim.position.set(-4, 1.5, -3);
    scene.add(rim);

    const rig = new Group();
    scene.add(rig);

    // rock
    const rock = new Mesh(
        makeRockGeometry(),
        new MeshStandardMaterial({ color: 0x9ba19c, roughness: 0.9, metalness: 0.04, flatShading: true, envMap, envMapIntensity: 0.5 }),
    );
    rig.add(rock);

    // silicon ingot
    const ingotMat = new MeshPhysicalMaterial({
        color: 0xc6ced8,
        metalness: 0.95,
        roughness: 0.14,
        clearcoat: 0.5,
        clearcoatRoughness: 0.18,
        envMap,
        envMapIntensity: 1.25,
        emissive: new Color(0xff7a2a),
        emissiveIntensity: 0,
    });
    const ingot = new Mesh(makeIngotGeometry(), ingotMat);
    ingot.rotation.order = 'ZYX';
    rig.add(ingot);

    // the deck tilts the wafer, die and package towards the camera
    const deck = new Group();
    rig.add(deck);

    const waferTex = makeWaferTexture();
    const edgeMat = new MeshStandardMaterial({ color: 0xbac3cb, metalness: 0.9, roughness: 0.28, envMap });
    const waferTop = new MeshPhysicalMaterial({
        map: waferTex.tex,
        metalness: 0.8,
        roughness: 0.12,
        iridescence: 1,
        iridescenceIOR: 1.8,
        iridescenceThicknessMinimum: 180,
        iridescenceThicknessMaximum: 620,
        clearcoat: 0.5,
        envMap,
        envMapIntensity: 1.2,
        emissive: new Color(TEAL),
        emissiveIntensity: 0,
    });
    const wafer = new Mesh(new CylinderGeometry(1.55, 1.55, 0.035, 160, 1), [edgeMat, waferTop, edgeMat]);
    deck.add(wafer);

    // die: the top face is drawn on a canvas so blocks can light up
    const dieCanvas = canvasTexture(1024, (ctx, n) => {
        ctx.fillStyle = '#eef3f3';
        ctx.fillRect(0, 0, n, n);
    });
    // unlit, so the artwork reads exactly as drawn from every angle
    const dieTop = new MeshBasicMaterial({ map: dieCanvas.tex, toneMapped: false });
    const dieSide = new MeshStandardMaterial({ color: 0x8e979f, metalness: 0.85, roughness: 0.3, envMap });
    const die = new Mesh(new BoxGeometry(1, 0.06, 1), [dieSide, dieSide, dieTop, dieSide, dieSide, dieSide]);
    deck.add(die);

    // package: substrate and a few capacitors
    const pkg = new Group();
    const subTex = makeSubstrateTexture();
    const subSide = new MeshStandardMaterial({ color: 0x154744, roughness: 0.6 });
    const subTop = new MeshStandardMaterial({ map: subTex.tex, roughness: 0.55, metalness: 0.1 });
    const substrate = new Mesh(new BoxGeometry(2.3, 0.09, 2.3), [subSide, subSide, subTop, subSide, subSide, subSide]);
    pkg.add(substrate);
    const capMat = new MeshStandardMaterial({ color: 0xc9b48b, roughness: 0.5 });
    const capGeo = new BoxGeometry(0.13, 0.06, 0.07);
    [[-0.85, -0.95], [-0.55, -0.95], [0.6, -0.95], [0.9, -0.95], [-0.95, 0.75], [0.95, 0.8], [-0.7, 0.98], [0.75, 0.98]].forEach(([x, z]) => {
        const cap = new Mesh(capGeo, capMat);
        cap.position.set(x, 0.075, z);
        pkg.add(cap);
    });
    deck.add(pkg);

    // soft shadow under the rock and the crystal
    const shadow = new Mesh(
        new PlaneGeometry(3.6, 3.6),
        new MeshBasicMaterial({ map: makeShadowTexture().tex, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -1.45;
    scene.add(shadow);

    /* ----- die artwork and highlights ----- */

    const dieImage = new Image();
    let dieImageReady = false;
    let highlight = null;
    let hot = 0;

    function drawDie() {
        const { ctx, canvas: c } = dieCanvas;
        const n = c.width;
        if (dieImageReady) ctx.drawImage(dieImage, 0, 0, n, n);
        if (highlight && BLOCKS[highlight]) {
            const [bx, by, bw, bh] = BLOCKS[highlight];
            const k = n / SPAN;
            const x = (bx - CROP) * k;
            const y = (by - CROP) * k;
            const w = bw * k;
            const h = bh * k;
            ctx.fillStyle = 'rgba(39, 162, 167, 0.24)';
            ctx.fillRect(x, y, w, h);
            ctx.strokeStyle = '#27a2a7';
            ctx.lineWidth = 7;
            ctx.strokeRect(x + 3.5, y + 3.5, w - 7, h - 7);
        }
        dieCanvas.tex.needsUpdate = true;
    }

    dieImage.onload = () => {
        dieImageReady = true;
        drawDie();
    };
    dieImage.src = story.dataset.dieTexture || 'public/3d/die-top.webp';

    function setHighlight(block) {
        if (block === highlight) return;
        highlight = block;
        drawDie();
    }

    /* ----- input ----- */

    const pointer = new Vector2();
    const raycaster = new Raycaster();
    let yaw = 0;
    let pitch = 0;
    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let lastInput = 0;
    let downX = 0;
    let downY = 0;
    let hovered = null;
    let sNow = 0;
    let spin = 0;
    let lastSpinNote = -Infinity;

    function emit(name, detail) {
        document.dispatchEvent(new CustomEvent(name, { detail }));
    }

    function pickBlock(clientX, clientY) {
        if (sNow < STAGES - 0.35) return null;
        const r = canvas.getBoundingClientRect();
        pointer.set(((clientX - r.left) / r.width) * 2 - 1, -((clientY - r.top) / r.height) * 2 + 1);
        raycaster.setFromCamera(pointer, camera);
        const hit = raycaster.intersectObject(die, false)[0];
        if (!hit || !hit.face || hit.face.materialIndex !== 2 || !hit.uv) return null;
        const px = CROP + hit.uv.x * SPAN;
        const py = CROP + (1 - hit.uv.y) * SPAN;
        const [dx, dy, dw, dh] = DOODLE;
        if (px >= dx && px <= dx + dw && py >= dy && py <= dy + dh) return '__doodle';
        for (const [name, [x, y, w, h]] of Object.entries(BLOCKS)) {
            if (px >= x && px <= x + w && py >= y && py <= y + h) return name;
        }
        return null;
    }

    canvas.addEventListener('pointerdown', (e) => {
        dragging = true;
        lastX = downX = e.clientX;
        lastY = downY = e.clientY;
        lastInput = performance.now();
        if (e.pointerType === 'mouse') canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
        if (dragging) {
            const turn = (e.clientX - lastX) * 0.008;
            yaw += turn;
            spin += Math.abs(turn);
            if (spin > 7 && performance.now() - lastSpinNote > 9000) {
                lastSpinNote = performance.now();
                spin = 0;
                emit('chip:spin', { stage: Math.round(sNow) });
            }
            if (e.pointerType === 'mouse') pitch = clamp(pitch + (e.clientY - lastY) * 0.004, -0.35, 0.35);
            lastX = e.clientX;
            lastY = e.clientY;
            lastInput = performance.now();
            return;
        }
        if (e.pointerType !== 'mouse') return;
        const b = pickBlock(e.clientX, e.clientY);
        canvas.style.cursor = b ? 'pointer' : 'grab';
        const block = b === '__doodle' ? null : b;
        if (block !== hovered) {
            hovered = block;
            setHighlight(block);
            emit('chip:hover', { block });
        }
    });
    const endDrag = (e) => {
        if (!dragging) return;
        dragging = false;
        const moved = Math.hypot(e.clientX - downX, e.clientY - downY);
        if (moved < 6) {
            const b = pickBlock(e.clientX, e.clientY);
            if (b === '__doodle') emit('chip:doodle', {});
            else if (b) {
                setHighlight(b);
                emit('chip:select', { block: b });
            }
        }
    };
    canvas.addEventListener('pointerup', endDrag);
    canvas.addEventListener('pointercancel', () => { dragging = false; });
    canvas.addEventListener('pointerleave', () => {
        if (hovered) {
            hovered = null;
            emit('chip:hover', { block: null });
        }
        canvas.style.cursor = '';
    });

    document.addEventListener('chip:highlight', (e) => setHighlight(e.detail?.block || null));
    document.addEventListener('chip:overclock', () => { hot = 5; });

    /* ----- layout ----- */

    let fitDistance = 6.4;
    function resize() {
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        const halfV = Math.tan((camera.fov * Math.PI) / 360);
        fitDistance = 1.75 / (halfV * Math.min(camera.aspect, 1));
        camera.updateProjectionMatrix();
    }
    new ResizeObserver(resize).observe(canvas);
    resize();

    /* ----- scroll progress ----- */

    let target = 0;
    function readScroll() {
        const r = story.getBoundingClientRect();
        const total = story.offsetHeight - window.innerHeight;
        target = total > 0 ? clamp(-r.top / total) * STAGES : 0;
    }
    window.addEventListener('scroll', readScroll, { passive: true });
    window.addEventListener('resize', readScroll);
    readScroll();
    sNow = target;

    /* ----- animation ----- */

    let visible = true;
    new IntersectionObserver((entries) => {
        visible = entries.some((en) => en.isIntersecting);
        if (visible) frame.last = performance.now();
    }).observe(story);

    let time = 0;
    function frame(now) {
        requestAnimationFrame(frame);
        if (!visible) return;
        const dt = Math.min(0.05, (now - (frame.last || now)) / 1000);
        frame.last = now;
        time += dt;

        sNow += (target - sNow) * (1 - Math.exp(-dt * 6));
        spin *= Math.exp(-dt * 0.6);
        const s = dwell(sNow);

        // idle return to a good viewing angle after the visitor lets go
        if (!dragging && now - lastInput > 2500) {
            yaw += (0 - yaw) * (1 - Math.exp(-dt * 1.2));
        }
        if (!dragging) pitch += (0 - pitch) * (1 - Math.exp(-dt * 3));
        const sway = Math.sin(time * 0.45) * 0.22 * seg(s, 2.6, 3.2);
        rig.rotation.y = yaw + sway;
        rig.rotation.x = pitch;

        // rock (stages 0-1)
        const rockOut = seg(s, 1.05, 1.6);
        const rockScale = (1 + 0.1 * seg(s, 0, 1)) * (1 - rockOut);
        rock.visible = rockScale > 0.001;
        rock.scale.setScalar(Math.max(rockScale, 0.0001));
        rock.rotation.y = time * 0.25 + rockOut * 2.4;
        rock.rotation.x = Math.sin(time * 0.3) * 0.12;

        // silicon ingot (1-3)
        const ingotIn = seg(s, 1.35, 1.95);
        const lay = seg(s, 2.0, 2.4);
        const ingotOut = seg(s, 2.55, 2.95);
        const ingotScale = ingotIn * (1 - ingotOut);
        ingot.visible = ingotScale > 0.001;
        ingot.scale.setScalar(Math.max(ingotScale, 0.0001));
        ingot.position.set(-0.9 * seg(s, 2.2, 2.7), lerp(-0.5, 0, ingotIn), 0);
        ingot.rotation.y = time * 0.5;
        ingot.rotation.z = (Math.PI / 2) * lay;
        ingotMat.emissiveIntensity = 1.6 * ingotIn * (1 - seg(s, 1.6, 2.05));

        // deck tilt
        deck.rotation.x = lerp(0, 0.98, seg(s, 2.3, 2.95)) - 0.1 * seg(s, 4.2, 4.9);

        // wafer (2-4)
        const wIn = seg(s, 2.25, 2.95);
        const wOut = seg(s, 3.55, 4.05);
        const ingotEnd = -0.9 * seg(s, 2.2, 2.7) + 1.25 * ingotScale;
        const wScale = lerp(0.32, 1, wIn) * (1 - 0.92 * wOut);
        wafer.visible = wIn > 0.001 && wOut < 0.999;
        wafer.scale.setScalar(Math.max(wScale, 0.0001));
        wafer.position.set(lerp(ingotEnd, 0, wIn), -0.55 * wOut, 0);
        wafer.rotation.z = lerp(Math.PI / 2, 0, wIn);
        waferTop.emissiveIntensity = 0.45 * Math.sin(Math.PI * seg(s, 3.0, 3.5));

        // die (3-5)
        const dIn = seg(s, 3.45, 4.0);
        const settle = seg(s, 4.2, 4.85);
        die.visible = dIn > 0.001;
        const dScale = lerp(0.1, 1.9, dIn) * lerp(1, 0.85, settle);
        die.scale.set(dScale, dScale, dScale);
        die.position.set(0, lerp(lerp(0.03, 0.6, dIn), 0.08, settle), 0);

        // package (4-5)
        const pIn = seg(s, 4.15, 4.75);
        pkg.visible = pIn > 0.001;
        pkg.scale.setScalar(Math.max(pIn, 0.0001));
        pkg.position.y = lerp(-0.9, 0.005, pIn);

        // overclock easter egg
        if (hot > 0) {
            hot = Math.max(0, hot - dt);
            const heat = hot > 1.2 ? 1 : hot / 1.2;
            const glow = heat * (0.55 + 0.25 * Math.sin(time * 18));
            dieTop.color.setRGB(1, 1 - 0.45 * glow, 1 - 0.75 * glow);
            rig.position.x = (Math.random() - 0.5) * 0.012 * heat;
        } else {
            dieTop.color.setRGB(1, 1, 1);
            rig.position.x = 0;
        }

        // shadow only under the rock and the crystal
        shadow.material.opacity = 1 - seg(s, 2.2, 2.7);
        shadow.visible = shadow.material.opacity > 0.01;

        camera.position.set(0, lerp(0.55, 0.35, seg(s, 2.3, 3)), fitDistance * lerp(1, 0.94, seg(s, 4.2, 5)));
        camera.lookAt(0, 0, 0);

        renderer.render(scene, camera);
        if (!story.classList.contains('is-3d-ready')) story.classList.add('is-3d-ready');
    }
    requestAnimationFrame(frame);
}

function init() {
    if (document.documentElement.classList.contains('flat-story')) return;
    const story = document.querySelector('[data-story]');
    const canvas = story && story.querySelector('canvas');
    if (!story || !canvas) return;
    start(story, canvas);
}

init();
