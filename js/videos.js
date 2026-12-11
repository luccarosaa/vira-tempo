const CHAVE_PROGRESSO = 'viraTempo.progresso';
const TOLERANCIA_VIDEO = 0.5;
const caminhos = {
    1: [2],
    2: [4, 7, 11],
    3: [2],
    4: [3, 5],
    5: [3, 6],
    6: [10],
    7: [8],
    8: [9],
    9: [8, 10, 11],
    10: [8],
    11: []
};

const botoesFase = [...document.querySelectorAll('.fase-mapa')];
const videoPlayer = document.getElementById('videoPlayer');
const loadingIndicator = document.getElementById('loading-indicator');
const videosDiv = document.getElementById('videos');
const avisoFase = document.getElementById('aviso-fase');
const avisoVideo = document.getElementById('aviso-video');
const fasesConcluidas = new Set(carregarProgresso());
let faseAtual = null;
let corrigindoSalto = false;

function faseValida(fase) {
    return Number.isInteger(fase) && caminhos[fase] !== undefined;
}

function carregarProgresso() {
    try {
        const salvo = JSON.parse(localStorage.getItem(CHAVE_PROGRESSO));
        return Array.isArray(salvo) ? salvo.filter(faseValida) : [];
    } catch (erro) {
        console.warn('Não foi possível carregar o progresso do Vira-Tempo.', erro);
        return [];
    }
}

function salvarProgresso() {
    try {
        localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify([...fasesConcluidas]));
    } catch (erro) {
        console.warn('Não foi possível salvar o progresso do Vira-Tempo.', erro);
    }
}

function obterFasesLiberadas() {
    const liberadas = new Set([1, ...fasesConcluidas]);

    fasesConcluidas.forEach(function(fase) {
        caminhos[fase].forEach(function(destino) {
            liberadas.add(destino);
        });
    });

    return liberadas;
}

function atualizarMapa() {
    const liberadas = obterFasesLiberadas();

    botoesFase.forEach(function(botao) {
        const fase = Number(botao.dataset.fase);
        const icone = botao.querySelector('i');
        let estado = 'travada';
        let classeEstado = 'fase-travada';
        let classeIcone = 'fa-lock';

        if (fasesConcluidas.has(fase)) {
            estado = 'concluída';
            classeEstado = 'fase-concluida';
            classeIcone = 'fa-check';
        } else if (liberadas.has(fase)) {
            estado = 'disponível';
            classeEstado = 'fase-disponivel';
            classeIcone = 'fa-hourglass-start';
        }

        botao.classList.remove('fase-concluida', 'fase-disponivel', 'fase-travada');
        botao.classList.add(classeEstado);
        botao.setAttribute('aria-label', 'Fase ' + fase + ' ' + estado);
        icone.className = 'fa-solid ' + classeIcone;

        if (estado === 'travada') {
            botao.setAttribute('aria-disabled', 'true');
        } else {
            botao.removeAttribute('aria-disabled');
        }
    });
}

function mostrarAviso(mensagem) {
    avisoFase.textContent = mensagem;
    avisoFase.hidden = false;
}

function limparAviso() {
    avisoFase.hidden = true;
    avisoFase.textContent = '';
}

function mostrarAvisoVideo(mensagem) {
    avisoVideo.textContent = mensagem;
    avisoVideo.hidden = false;
}

function limparAvisoVideo() {
    avisoVideo.hidden = true;
    avisoVideo.textContent = '';
}

function obterFaixasAssistidas() {
    const faixas = [];

    for (let indice = 0; indice < videoPlayer.played.length; indice++) {
        faixas.push([videoPlayer.played.start(indice), videoPlayer.played.end(indice)]);
    }

    return faixas;
}

function calcularFimContinuo(faixas) {
    let fim = 0;

    for (const [inicio, fimDaFaixa] of faixas) {
        if (inicio > fim + TOLERANCIA_VIDEO) break;
        fim = Math.max(fim, fimDaFaixa);
    }

    return fim;
}

function coberturaCompleta(faixas, duracao) {
    if (!Number.isFinite(duracao) || duracao <= 0) return false;

    const tempoAssistido = faixas.reduce(function(total, faixa) {
        return total + faixa[1] - faixa[0];
    }, 0);

    return calcularFimContinuo(faixas) >= duracao - TOLERANCIA_VIDEO &&
        tempoAssistido >= duracao - TOLERANCIA_VIDEO;
}

function abrirVideo(url, fase) {
    faseAtual = fase;
    corrigindoSalto = false;
    limparAvisoVideo();
    videosDiv.style.display = 'flex';
    loadingIndicator.style.display = 'flex';

    videoPlayer.onloadeddata = function() {
        loadingIndicator.style.display = 'none';
        videoPlayer.play().catch(function() {});
    };

    videoPlayer.onerror = function() {
        loadingIndicator.style.display = 'none';
        videosDiv.style.display = 'none';
        faseAtual = null;
        mostrarAviso('Não foi possível carregar o vídeo desta fase.');
    };

    videoPlayer.src = url;

    if (videoPlayer.requestFullscreen) {
        videoPlayer.requestFullscreen().catch(function() {});
    }
}

function fecharVideo() {
    videosDiv.style.display = 'none';
    videoPlayer.pause();
    videoPlayer.currentTime = 0;
    faseAtual = null;
    corrigindoSalto = false;
    limparAvisoVideo();
}

function sairDaTelaCheia() {
    if (document.fullscreenElement) {
        document.exitFullscreen();
    }
}

function concluirFase(fase) {
    if (!faseValida(fase)) return;

    if (fasesConcluidas.has(fase)) {
        mostrarAviso('Fase ' + fase + ' reassistida.');
        return;
    }

    const liberadasAntes = obterFasesLiberadas();
    fasesConcluidas.add(fase);
    salvarProgresso();
    atualizarMapa();

    if (fase === 11) {
        mostrarAviso('Você concluiu o Vira-Tempo!');
        return;
    }

    const novasFases = caminhos[fase].filter(function(destino) {
        return !liberadasAntes.has(destino);
    });
    const complemento = novasFases.length ? ' Fases liberadas: ' + novasFases.join(', ') + '.' : '';
    mostrarAviso('Fase ' + fase + ' concluída.' + complemento);
}

botoesFase.forEach(function(botao) {
    botao.addEventListener('click', function() {
        const fase = Number(botao.dataset.fase);

        if (!obterFasesLiberadas().has(fase)) {
            mostrarAviso('Fase ' + fase + ' travada. Conclua uma fase anterior para liberá-la.');
            document.querySelector('.fase-disponivel')?.focus();
            return;
        }

        limparAviso();
        abrirVideo(botao.dataset.video, fase);
    });
});

videoPlayer.addEventListener('ended', function() {
    if (!fasesConcluidas.has(faseAtual) && !coberturaCompleta(obterFaixasAssistidas(), videoPlayer.duration)) {
        corrigindoSalto = true;
        videoPlayer.currentTime = calcularFimContinuo(obterFaixasAssistidas());
        mostrarAvisoVideo('Assista ao vídeo inteiro para concluir esta fase.');
        videoPlayer.play().catch(function() {});
        return;
    }

    concluirFase(faseAtual);
    fecharVideo();
    sairDaTelaCheia();
});

videoPlayer.addEventListener('seeking', function() {
    if (corrigindoSalto || faseAtual === null || fasesConcluidas.has(faseAtual)) return;

    const limiteAssistido = calcularFimContinuo(obterFaixasAssistidas());

    if (videoPlayer.currentTime > limiteAssistido + TOLERANCIA_VIDEO) {
        corrigindoSalto = true;
        videoPlayer.currentTime = limiteAssistido;
        mostrarAvisoVideo('Avanço bloqueado: assista a este trecho antes de continuar.');
    }
});

videoPlayer.addEventListener('seeked', function() {
    corrigindoSalto = false;
});

videoPlayer.addEventListener('ratechange', function() {
    if (videoPlayer.playbackRate > 2) videoPlayer.playbackRate = 2;
});

console.assert(
    botoesFase.length === Object.keys(caminhos).length &&
    Object.values(caminhos).every(function(destinos) { return destinos.every(faseValida); }),
    'Configuração inválida dos caminhos do Vira-Tempo.'
);
console.assert(
    coberturaCompleta([[0, 10]], 10) && !coberturaCompleta([[0, 2], [9, 10]], 10),
    'Validação inválida da reprodução contínua dos vídeos.'
);

atualizarMapa();
