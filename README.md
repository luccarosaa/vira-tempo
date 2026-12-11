# Vira-Tempo

Projeto audiovisual de hipermídia apresentado como site interativo. A história acompanha três amigos e uma viagem no tempo; o visitante pode conhecer a sinopse e os personagens, percorrer um mapa e escolher cenas em vídeo.

A proposta se inspira em *O jardim de veredas que se bifurcam* e combina narrativa fragmentada com temas de amizade, relações familiares e afetivas. O site também mostra materiais extras sobre a criação do projeto.

## Como explorar

Abra [`index.html`](index.html) no navegador. Use o menu para visitar a sinopse, o jogo, os personagens e os extras. Na seção do jogo, clique nas áreas do mapa para abrir os vídeos. Os vídeos apontam para endereços externos, então dependem de conexão e da disponibilidade desses arquivos. O HTML também referencia arquivos de Font Awesome que não constam neste repositório; alguns ícones podem não aparecer ao abrir a página localmente.

## Especificações técnicas

- HTML, CSS e JavaScript sem framework ou etapa de compilação.
- Mapa de imagem HTML para a seleção das cenas e elemento `<video>` para reprodução.
- Imagens em [`img/`](img/); uso de `localStorage` pelo script do jogo.
- Fontes externas do Google Fonts e vídeos hospedados fora do repositório.
