  // --- Função de geração de número aleatório seguro em 0..max-1
    function secureRandomInt(max) {
      // Cria um Uint32Array e usa crypto.getRandomValues para preencher com entropia segura
      const arr = new Uint32Array(1);
      window.crypto.getRandomValues(arr);   // preenche arr[0] com valor aleatório
      return arr[0] % max;                 // reduz ao intervalo desejado (não perfeitamente uniforme para valores grandes, mas suficiente aqui)
    }

    // --- Função que embaralha um array usando Fisher-Yates com random seguro
    function shuffleArray(arr) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = secureRandomInt(i + 1); // índice aleatório entre 0 e i
        [arr[i], arr[j]] = [arr[j], arr[i]]; // troca os elementos
      }
      return arr;
    }

    // --- Gera uma senha garantindo pelo menos um caractere de cada conjunto selecionado
    function gerarSenhaSegura(tamanho, opts) {
      // Conjuntos de caracteres
      const sets = {
        lower: 'abcdefghijklmnopqrstuvwxyz',
        upper: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
        numbers: '0123456789',
        symbols: '!@#$%^&*()-_+=[]{};:,.<>?'
      };

      // Recolhe quais conjuntos o usuário ativou
      const usados = [];
      if (opts.lower) usados.push(sets.lower);
      if (opts.upper) usados.push(sets.upper);
      if (opts.numbers) usados.push(sets.numbers);
      if (opts.symbols) usados.push(sets.symbols);

      // Validação: pelo menos um conjunto deve estar selecionado
      if (usados.length === 0) {
        throw new Error('Selecione ao menos um tipo de caractere (letras, números ou símbolos).');
      }

      // Força limites do tamanho para evitar abusos
      const length = Math.max(4, Math.min(64, Number(tamanho) || 12));

      // Construímos a senha garantindo 1 caractere de cada conjunto usado
      const senhaArray = [];

      // 1) adiciona um caractere de cada conjunto selecionado para garantir diversidade
      for (const conjunto of usados) {
        const idx = secureRandomInt(conjunto.length);
        senhaArray.push(conjunto[idx]);
      }

      // 2) monta um pool combinado com todos os caracteres permitidos
      const todos = usados.join('');

      // 3) preenche o restante com caracteres aleatórios do pool combinado
      for (let i = senhaArray.length; i < length; i++) {
        const idx = secureRandomInt(todos.length);
        senhaArray.push(todos[idx]);
      }

      // 4) embaralha para que os caracteres garantidos não fiquem sempre nas primeiras posições
      shuffleArray(senhaArray);

      // 5) retorna como string
      return senhaArray.join('');
    }

    // --- Conexão com a UI: elementos e eventos
    const btnGerar = document.getElementById('gerar');
    const btnCopiar = document.getElementById('copiar');
    const campoTamanho = document.getElementById('tamanho');
    const outSenha = document.getElementById('senha');

    // Ao clicar em "Gerar Senha" — lê opções e tenta gerar
    btnGerar.addEventListener('click', function () {
      // Lê as opções de checkbox
      const opts = {
        lower: document.getElementById('opt-lower').checked,
        upper: document.getElementById('opt-upper').checked,
        numbers: document.getElementById('opt-numbers').checked,
        symbols: document.getElementById('opt-symbols').checked
      };

      try {
        // Gera a senha com base no tamanho e opções
        const senha = gerarSenhaSegura(campoTamanho.value, opts);
        outSenha.textContent = senha; // exibe no HTML
      } catch (err) {
        // Em caso de erro (ex.: nada selecionado) mostramos alerta
        alert(err.message);
      }
    });

    // Botão "Copiar" — copia a senha atual para a área de transferência
    btnCopiar.addEventListener('click', async function () {
      const texto = outSenha.textContent.trim();
      if (!texto) {
        alert('Nenhuma senha para copiar. Gere uma senha primeiro.');
        return;
      }

      // Usa a API moderna navigator.clipboard (assíncrona) quando disponível
      if (navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(texto);
          btnCopiar.textContent = 'Copiado ✓';
          setTimeout(() => btnCopiar.textContent = 'Copiar', 1500);
        } catch (e) {
          // fallback para método mais antigo caso não funcione
          fallbackCopy(texto);
        }
      } else {
        // fallback
        fallbackCopy(texto);
      }
    });

    // Fallback: cria um textarea temporário para copiar (compatibilidade)
    function fallbackCopy(text) {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand('copy');
        btnCopiar.textContent = 'Copiado ✓';
        setTimeout(() => btnCopiar.textContent = 'Copiar', 1500);
      } catch (e) {
        alert('Não foi possível copiar automaticamente. Seleciona e copie manualmente.');
      }
      document.body.removeChild(ta);
    }







