const $ = id => document.getElementById(id);

let unlocked = 0,
    current = 0,
    stage = 0,
    busy = false;

const audio = $('audio');

audio.src = "music/Nothing's Gonna Hurt You Baby - Cigarettes After Sex.mp3";
audio.loop = true;
audio.volume = 0.7;

$('title').textContent = TARJETA.titulo;
$('intro').textContent = TARJETA.bienvenida;
$('start').textContent = TARJETA.boton;
$('last').textContent = TARJETA.final;

document.title = TARJETA.titulo;

// Animación de nieve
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

// Reproducción de música
async function play() {
    try {
        await audio.play();
        $('music').textContent = 'Ⅱ';
    } catch (error) {
        $('music').textContent = '♫';
        $('music').title = 'No se pudo reproducir la música. Comprueba el archivo MP3.';
        console.error(error);
    }
}

// Abrir tarjeta
$('start').onclick = () => {
    $('welcome').hidden = true;
    $('room').hidden = false;
    $('music').hidden = false;

    play();
    render();
};

// Pausar o reproducir música
$('music').onclick = () => {
    if (audio.paused) {
        play();
    } else {
        audio.pause();
        $('music').textContent = '♫';
    }
};

// Mostrar los regalos
function render() {
    $('gifts').replaceChildren();

    TARJETA.regalos.forEach((g, i) => {
        const b = document.createElement('button');

        b.className = 'gift' + (i < unlocked ? ' done' : '');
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

    $('finish').hidden = unlocked < TARJETA.regalos.length;
}

// Abrir un regalo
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

// Animaciones para desenvolver los regalos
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
            }

            $('step').textContent = 'PARA TI';
            $('next').textContent = 'Guardar este recuerdo';
            $('next').disabled = false;

            unlocked = Math.max(unlocked, current + 1);

            busy = false;

            render();

        }, 650);
    }
}

// Controles de los regalos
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

// Mostrar mensaje final
$('finish').onclick = () => {
    $('room').hidden = true;
    $('ending').hidden = false;
};

// Reiniciar la experiencia
$('again').onclick = () => {
    unlocked = 0;

    $('ending').hidden = true;
    $('room').hidden = false;

    render();
};
