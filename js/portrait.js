/*
 * The hero portrait: a halftone of Ahmad drawn as dots on a canvas.
 * It prints in line by line on load, the dots move out of the cursor's way
 * and spring back, a click sends a ripple, and a double-click redraws it in
 * characters. The photo itself is never shipped, only the dot sizes below.
 */
(function () {
    'use strict';

    var DATA = '100,119,AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKgv17542xeAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOdpwxuu14_____4UAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXrk4upqnlr_______7VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKhupwrwy0xpmy____88_zAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANQTasu4y8____1uv______83FAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABkpofdp066_____-uut______96NAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAbqutzwnx8________4l0______5_cAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlups042v-__________e97_____3_qAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGmmms36345___________d7432-__8yuAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVnmv4-__84-___________h4____-_9vqAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVfru28____57__________-n490x7_97tnAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQkmrz6____8426430yy4___up0601r0-8roAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKnfnw9_____2tgZUOMUYk1-_hr281zzr29ouAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIeZlx6_____nTLGEEDGKPblqudo6__xwur0qgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKYNgy9_____UMJFCBBCEHPXfjkjq___-y0jusgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAARTSs6____oQJICBAAAAEIOUadakm2____2fptVAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAETLo-____YNFDBAAAAAAEIMRWafhmv____ufq0KAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIRKb7____RJCAAAAAAAAAFGLNUajgls____vfv5CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIINN56___QFAAAAAAAAAAAEHJMSbfejp7___phy4AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIURm7__-OCAAAAAAAAAAACEGIMSjZbin7__6eu-xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAfUfay-__NBAAAAAAAAAAAACFGKNTXUYhm-__xd9_hAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHdiRo9__PAAAAAAAAAABAAACFJKOWSTYhm-_9f545BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAATWbZ4__VAAAAAAAAAAFBBAADFKMRQRTZgs-_4u_6rAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUPpNm__hAAAAAAAAAACGECAADGLOPRRWahx_4m_85LAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJsXdz_4AAAMTNJJGCEBFEAABDJOSXaXYamv-m7__uAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACcWQr5_KARmpusuicRJFDGAAAFSZiormffs61-___HAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADUOKtx_fCipx8-9_3mTEEHDADDUv89744ppz8_0_7xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAALKWcf4_HfWLcpst12gFAANAENi7______z0z____-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHMUY1f_FUAAAKVYTNWJAAGTJRr9_70z27_9p6___7wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANNUgqsdGAAAASkmbGAAAAWcZlpcTLIJSg2yo___-1AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAKkfxr_AAAAAGfswkRAAAQlopmaNIJKMNWslz__7_BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmZfWsrBAAAJAU168zUAAGey53qjTLNQTOQpj____gAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAtemixlBABbv_y___1JAASr6_7_3jUfhaSShz___6AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAhU8p_AAAGNUn169wPAAKky_______3xkUYf____AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAUa_1RAAAGGPhrrYEAAAXy0_-95zz2-7mVe1___CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHd7_xAAALYYeeXMCAAAKp3y581iYYdhkiaf___fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAApz_zEAAAMcgfUNAAAAARr0x000woolfege4__xAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAunknAAAENUWSKCAAAADWn0upuquvvofYaf___AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsPAAAAAGOTSUZAAAAAJWh1xcfimmifaWZ-__AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJAAAAFTahkAAAAAAIXduuORYdZXYXXfysAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFAAAAAANdqqFAAAAAIUdadfMLPSTPTVa2qCAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAIASAAAAKfzqDAGGAAKZrjckUMKILMNSVghKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAFLAAAAJi3pCAIJIBCbpvxviWPIBEIPTZ4aAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAANAAAIkynQfr385yWo7_84qcWMDFLRZnlAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAVCAAFkm743_____-4-____-vkbJKQal_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMRCBAYf9__3-6tmroh0_______rPRYk3VAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAQIFAEnu_3fTRNMLLPWp05_____fNZnx3AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAdFIEMl__7aMCAAJSXhossz4__xKWl0-AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAULSLVj-k_FAAAAAAAEOc0_x9sIPvx8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAoQRWSdfYBYGAAAAAAAAAt_nicERpu6pAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAmTXaemMAALGOFGRDFTb30gYRGSk338AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAlZUddWAAAAAJTUMWhuxleXQSTl15_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAsjgchCAAAAAJMMMXjgddWTZez39_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABzmmkjAAAAEKKMNSbbYYUTeqq68_AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAL5mruhAAAAdprox0uWZWYgs26__BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAO_uxvYAAAMlxu18xSZabm24-__EAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAN2x2zbAADIWbathWWTbr8____CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAm24_xSIJEGIGHWUWWgu7____CAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAEr85taUVMMLCFWcjry-____pAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXAt35rmncXYJCPkux5____5mAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAk0-3vzokaONjx19____1plZBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAASEADi7_370yxvnu0______znjq__5wuphaXUPJEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAv4UAAEd2__5-_8857-____2vkimu____788--_______7wKAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAH6z0IAAAJXm7____________zqleiqu____9--____________vAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAb04wuHFAAAERZp-_________3tkhdflq8_______-____________AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABmt_31xuBAAAABLNUm_______8tmfbbdjqs________-___________2AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAXzuw_57z0BAAAAAADJPUgr2343ulfcaabflp_____________________AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACo5970__6306AAAAAAAABEHPWfosniaYYZaejo______________________AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAe5x__-69_4937cAAAAAAAAAACJTjnjdYVUYadhl______________________fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgz8_7___66__7758DAAAAAADAAACNfkgcXSSXaehj_______________________AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAk778__6___60__57778AAAAAABEDCENgkjaUSTXaeeh_______________________qAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAJ58-7---4---90---8-997AAAAAAEHFHOaheYSRUZbccg------------------------sAAAAAAAAAAAAAAAAAAAAAAAAAAAAs99--9---4----66--8--9-4AAAAACHHHLRXYVOQVacbak--------------------------7VAAAAAAAAAAAAAAAAAAAAAAAAA49999999996999982999999997FAAABFJJLORSPLMTZaZYr99999999999999999999999999999AAAAAAAAAAAAAAAAAAAAAAA558888888888888846888888888XAAABFKLMONKHKSaZVZ3888888888888888888888888888888BAAAAAAAAAAAAAAAAAAAAAS7377777777777777727777777777qGAABHMMMLHDFPYWSc77777777777777777777777777777775lAAAAAAAAAAAAAAAAAAA0452666666665666664566666666660TEADIMLJFCDMTQPt666666666666666666666666666666652xAAAAAAAAAAAAAAAAAAAy0404444444444444441444444444444lOEFKKIFCCINLe4444444444444444444444444444444443ysAAAAAAAAAAAAAAAAPyz33y33333333333333323333333333330gTONLGBBFJe33333333333333333333333333333333332zunDAAAAAAAAAAAAAAAhx1y1z111111111111111011111111111111zpeXNIMau1111111111111111111111111111111111110vqiIAAAAAAAAAAAAAmuzzyzuzzzzzyzzzzzzzzzxzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzwrldLAAAAAAAAAAAAAmutxxxxxxxxxxwxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxwsngZLAAAAAAAAAAAitsvvvvsvvvvvvuvvvvvvvvtvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvvsoibUHAAAAAAAAAAAYqspttttttttttrtttttttttsttttttttttttttttttttttttttttttttttttttttttttttttttttttttttsojdXQEAAAAAAAAAKkqqqrrrrrrrrrrprrrrrrrrqrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrokfZSMBAAAAAAAAAAhnonppppppppppnpppppppppoppppppppppppppppppppppppppppppppppppppppppppppppppppppppppokgaUOJAAAAAAAAAdhmmmmmmmmmmmmmkmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmmkgcWQLGAAAAAAAAAbdikjkkkkkkkkkkikkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkjgcXSNIEAAAAAAAWbdhihiiiiiiiiiiiiiiiiiiiihiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiiihgcYTOJFCAAAAAAASZbdffffffffffffdffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffffecZUQLHDBAAAAABUYacdddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddddbYVRMIFCAAAAAAAQVYZbbabbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbaYVRNJGDBAAAAANQVXYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYYXVROKHEBAAAAAAKNRUVWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWWVUROLIFCBAAAABLOQTUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUUTROLIGDBAAAAAAILOQRSSSSSSSSSSSRSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSSRQOLJGECAAAAAGILNPPQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQQPPNLJHECBAAAAAEHIKMNOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOOONMLJHFDBAAAABFHIKLMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMMLKIHFDCBAAAAADFGIJKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKKJIGFDCBAAAACDFGHIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIIHGFDCBAAAAABCDEFGGHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHHGGFEDCBBAAABBCDEEFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFFEEDCBBAAAAABBCCDDEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEEDDCCBBAAAAABBCCCDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDDCCCBBAAAAAAABBBBCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCBBBBAAAAAAAABBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBBAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';
    var ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
    var RAMP = ' .:-=+*#%@';
    var INK = '#121212';
    var TEAL = '#27a2a7';

    var canvas = document.querySelector('.portrait-canvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- the dots ---------- */
    var parts = DATA.split(',');
    var COLS = Number(parts[0]);
    var ROWS = Number(parts[1]);
    var cells = parts[2];
    var ROW_STEP = 0.92;

    var col = [];
    var row = [];
    var tone = [];
    for (var i = 0; i < cells.length; i++) {
        var v = ALPHABET.indexOf(cells.charAt(i)) / 63;
        if (v < 0.03) continue;
        col.push(i % COLS);
        row.push(Math.floor(i / COLS));
        tone.push(v);
    }
    var N = tone.length;
    var hx = new Float32Array(N);
    var hy = new Float32Array(N);
    var x = new Float32Array(N);
    var y = new Float32Array(N);
    var vx = new Float32Array(N);
    var vy = new Float32Array(N);
    var rad = new Float32Array(N);
    var heat = new Float32Array(N);

    var W = 0;
    var H = 0;
    var S = 6;
    var dpr = 1;

    function layout() {
        var r = canvas.getBoundingClientRect();
        if (!r.width || !r.height) return false;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        W = r.width;
        H = r.height;
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        S = Math.min(W / (COLS + 0.5), H / (ROWS * ROW_STEP + 0.5));
        var ox = (W - S * (COLS + 0.5)) / 2;
        var oy = H - S * (ROWS * ROW_STEP + 0.5);
        for (var k = 0; k < N; k++) {
            hx[k] = ox + col[k] * S + S / 2 + (row[k] % 2 ? S / 2 : 0);
            hy[k] = oy + row[k] * S * ROW_STEP + S / 2;
            x[k] = hx[k];
            y[k] = hy[k];
            vx[k] = vy[k] = 0;
            rad[k] = 0.5 * S * 0.96 * Math.sqrt(tone[k]);
        }
        return true;
    }

    /* ---------- input ---------- */
    var pointer = { x: 0, y: 0, on: false };
    var ascii = false;

    function local(e) {
        var r = canvas.getBoundingClientRect();
        return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    if (!reduceMotion) {
        canvas.addEventListener('pointermove', function (e) {
            var p = local(e);
            pointer.x = p.x;
            pointer.y = p.y;
            pointer.on = true;
            wake();
        });
        canvas.addEventListener('pointerleave', function () { pointer.on = false; wake(); });
        canvas.addEventListener('pointercancel', function () { pointer.on = false; wake(); });
        var taps = [];
        canvas.addEventListener('pointerdown', function (e) {
            var p = local(e);
            ripple(p.x, p.y);
            var now = Date.now();
            taps.push(now);
            taps = taps.filter(function (t) { return now - t < 2500; });
            if (taps.length >= 8) {
                taps = [];
                document.dispatchEvent(new CustomEvent('portrait:dizzy'));
            }
        });
    }
    canvas.addEventListener('dblclick', function (e) {
        e.preventDefault();
        ascii = !ascii;
        wake();
        draw();
    });

    function ripple(px, py) {
        var R = S * 30;
        for (var k = 0; k < N; k++) {
            var dx = x[k] - px;
            var dy = y[k] - py;
            var d = Math.sqrt(dx * dx + dy * dy) || 1;
            if (d > R) continue;
            var f = (1 - d / R) * S * 1.6;
            vx[k] += (dx / d) * f;
            vy[k] += (dy / d) * f;
            heat[k] = 1;
        }
        wake();
    }

    /* ---------- printing in ---------- */
    var printStart = 0;
    var PRINT_MS = 1500;
    var printing = !reduceMotion;

    /* ---------- loop ---------- */
    var running = false;
    var visible = true;

    function wake() {
        if (running || !visible) return;
        running = true;
        requestAnimationFrame(frame);
    }

    function step() {
        var R = S * 15;
        var R2 = R * R;
        var energy = 0;
        for (var k = 0; k < N; k++) {
            var fx = (hx[k] - x[k]) * 0.07;
            var fy = (hy[k] - y[k]) * 0.07;
            if (pointer.on) {
                var dx = x[k] - pointer.x;
                var dy = y[k] - pointer.y;
                var d2 = dx * dx + dy * dy;
                if (d2 < R2) {
                    var d = Math.sqrt(d2) || 1;
                    var t = 1 - d / R;
                    var f = t * t * S * 0.9;
                    fx += (dx / d) * f;
                    fy += (dy / d) * f;
                    if (t > heat[k]) heat[k] = t;
                }
            }
            vx[k] = (vx[k] + fx) * 0.84;
            vy[k] = (vy[k] + fy) * 0.84;
            x[k] += vx[k];
            y[k] += vy[k];
            heat[k] *= 0.96;
            energy += Math.abs(vx[k]) + Math.abs(vy[k]) + heat[k];
        }
        return energy;
    }

    function draw(now) {
        ctx.clearRect(0, 0, W, H);
        var scanY = Infinity;
        if (printing) {
            var p = Math.min(1, (now - printStart) / PRINT_MS);
            scanY = p * (H + S * 4);
            if (p >= 1) printing = false;
        }
        var grow = S * 4;
        if (ascii) {
            ctx.font = (S * 1.5).toFixed(1) + 'px "IBM Plex Mono", ui-monospace, monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
        }
        for (var pass = 0; pass < 2; pass++) {
            ctx.fillStyle = pass === 0 ? INK : TEAL;
            if (!ascii) ctx.beginPath();
            for (var k = 0; k < N; k++) {
                var hot = heat[k] > 0.12;
                if ((pass === 1) !== hot) continue;
                var r = rad[k];
                if (printing) {
                    var a = (scanY - hy[k]) / grow;
                    if (a <= 0) continue;
                    if (a < 1) r *= a * a * (3 - 2 * a);
                }
                if (ascii) {
                    var ch = RAMP.charAt(Math.min(RAMP.length - 1, Math.round(tone[k] * (RAMP.length - 1))));
                    if (ch !== ' ') ctx.fillText(ch, x[k], y[k]);
                } else {
                    ctx.moveTo(x[k] + r, y[k]);
                    ctx.arc(x[k], y[k], r, 0, Math.PI * 2);
                }
            }
            if (!ascii) ctx.fill();
        }
        if (printing && scanY < H) {
            ctx.fillStyle = TEAL;
            ctx.fillRect(0, scanY - 1, W, 2);
        }
    }

    function frame(now) {
        if (!visible) { running = false; return; }
        var energy = step();
        draw(now);
        if (printing || pointer.on || energy > 0.6) {
            requestAnimationFrame(frame);
        } else {
            for (var k = 0; k < N; k++) { x[k] = hx[k]; y[k] = hy[k]; heat[k] = 0; }
            draw(now);
            running = false;
        }
    }

    function start() {
        if (!layout()) return;
        if (printing) {
            printStart = performance.now();
            wake();
        } else {
            draw(performance.now());
        }
    }

    if (window.ResizeObserver) {
        var lastW = 0;
        new ResizeObserver(function () {
            var w = canvas.getBoundingClientRect().width;
            if (Math.abs(w - lastW) < 1) return;
            lastW = w;
            if (layout()) draw(performance.now());
        }).observe(canvas);
    }
    if (window.IntersectionObserver) {
        new IntersectionObserver(function (entries) {
            visible = entries.some(function (en) { return en.isIntersecting; });
            if (visible && (printing || pointer.on)) wake();
        }).observe(canvas);
    }

    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ascii) draw(performance.now()); });
    start();
})();
