
const $ = id => document.getElementById(id);

let unlocked = 0,
    current = 0,
    stage = 0,
    busy = false;

// ==========================================
// CONFIGURACIÓN DE LA MÚSICA
// ==========================================

const audio = $('audio') || new Audio();

audio.src = "./Nothing's Gonna Hurt You Baby - Cigarettes After Sex.mp3";
audio.loop = true;
audio.volume = 0.7;
audio.muted = false;
audio.preload = "auto";
audio.load();

// ==========================================
// TEXTOS PERSONALIZADOS
// ==========================================

$('title').textContent = TARJETA.titulo;
$('intro').textContent = TARJETA.bienvenida;
$('start').textContent = TARJETA.boton;
$('last').textContent = TARJETA.final;

document.title = TARJETA.titulo;

// ==========================================
// ANIMACIÓN DE NIEVE
// ==========================================

for (let i = 0; i < 35; i++) {
    const f = document.createElement('span');

    f.className = 'flake';
    f.textContent = '·';
    f.style.left = Math.random() * 100 + '%';
    f.style.fontSize = 8 + Math.random() * 19 + 'px';
    f.style.animationDuration = 7 + Math.random() * 12 + 's';
    f.style.animationDelay = -Math.random() * 18 + 's';

    $('snow').append(f);
}

// ==========================================
// REPRODUCIR MÚSICA
// ==========================================

async function play() {
    try {
        audio.muted = false;
        audio.volume = 0.7;

        await audio.play();

        $('music').textContent = 'Ⅱ';
        $('music').title = 'Pausar música';

    } catch (error) {
        $('music').textContent = '♫';

        console.error("Error de reproducción:", error);

        alert(
            "No se pudo reproducir la música: " +
            error.message
        );
    }
}

// ==========================================
// ABRIR TARJETA
// ==========================================

$('start').onclick = () => {

    // Iniciar música directamente con el clic
    play();

    $('welcome').hidden = true;
    $('room').hidden = false;
    $('music').hidden = false;

    render();
};

// ==========================================
// BOTÓN DE MÚSICA
// ==========================================

$('music').onclick = () => {
    if (audio.paused) {
        play();
    } else {
        audio.pause();

        $('music').textContent = '♫';
        $('music').title = 'Reproducir música';
    }
};

// ==========================================
// MOSTRAR LOS REGALOS
// ==========================================

function render() {
    $('gifts').replaceChildren();

    TARJETA.regalos.forEach((g, i) => {
        const b = document.createElement('button');

        b.className =
            'gift' + (i < unlocked ? ' done' : '');

        b.disabled = i > unlocked;

        b.setAttribute(
            'aria-label',
            g.titulo + (i > unlocked ? ' bloqueado' : '')
        );

        const s = document.createElement('span');

        s.textContent = i < unlocked
            ? '✓ ' + (i + 1)
            : i > unlocked
                ? '🔒 ' + (i + 1)
                : 'Regalo ' + (i + 1);

        b.append(s);

        b.onclick = () => openGift(i);

        $('gifts').append(b);
    });

    $('progress').textContent =
        `${unlocked} de ${TARJETA.regalos.length} regalos abiertos`;

    $('finish').hidden =
        unlocked < TARJETA.regalos.length;
}

// ==========================================
// ABRIR UN REGALO
// ==========================================

function openGift(i) {
    current = i;
    stage = 0;
    busy = false;

    $('package').hidden = false;
    $('package').className = 'package';

    $('letter').hidden = true;

    $('step').textContent = 'QUITA EL LAZO';
    $('next').textContent = 'Quitar el lazo';
    $('next').disabled = false;

    $('modal').showModal();
}

// ==========================================
// ANIMACIONES PARA DESENVOLVER LOS REGALOS
// ==========================================

function advance() {
    if (busy) return;

    if (stage === 3) {
        $('modal').close();
        return;
    }

    stage++;

    $('package').className = 'package s' + stage;

    if (stage === 1) {

        $('step').textContent = 'RETIRA EL ENVOLTORIO';
        $('next').textContent = 'Desenvolver';

    } else if (stage === 2) {

        $('step').textContent = 'ABRE LA CAJA';
        $('next').textContent = 'Abrir regalo';

    } else {

        busy = true;

        $('package').className = 'package s2 open';
        $('next').disabled = true;

        setTimeout(() => {

            if (!$('modal').open) {
                busy = false;
                return;
            }

            const g = TARJETA.regalos[current];

            $('package').hidden = true;
            $('letter').hidden = false;

            $('giftTitle').textContent = g.titulo;
            $('message').textContent = g.mensaje;

            $('photo').hidden = !g.imagen;

            if (g.imagen) {
                $('photo').src = g.imagen;
            } else {
                $('photo').removeAttribute('src');
            }

            $('step').textContent = 'PARA TI';

            $('next').textContent =
                'Guardar este recuerdo';

            $('next').disabled = false;

            unlocked = Math.max(
                unlocked,
                current + 1
            );

            busy = false;

            render();

        }, 650);
    }
}

// ==========================================
// CONTROLES DE LOS REGALOS
// ==========================================

$('package').onclick = advance;
$('next').onclick = advance;

$('close').onclick = () => {
    if (!busy) {
        $('modal').close();
    }
};

$('modal').addEventListener('cancel', e => {
    if (busy) {
        e.preventDefault();
    }
});

// ==========================================
// MENSAJE FINAL
// ==========================================

$('finish').onclick = () => {
    $('room').hidden = true;
    $('ending').hidden = false;
};

// ==========================================
// REINICIAR LA EXPERIENCIA
// ==========================================

$('again').onclick = () => {
    unlocked = 0;
    current = 0;
    stage = 0;
    busy = false;

    $('ending').hidden = true;
    $('room').hidden = false;

    render();
};
