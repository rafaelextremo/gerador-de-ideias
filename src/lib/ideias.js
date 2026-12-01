import ideias from '../data/ideias.json'

export { ideias }

/** Identificador do link de cada ideia, feito do título — não entrega a posição nem o total. */
export function slug(ideia) {
  return ideia.titulo
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
}

const PELO_SLUG = new Map(ideias.map((i) => [slug(i), i]))

export function porSlug(s) {
  return PELO_SLUG.get(s)
}

/** Categorias = os pilares do calendário, na ordem em que o guia os apresenta. */
export const CATEGORIAS = [
  {
    id: 'todas',
    nome: 'Todas',
    curto: 'Todas',
    descricao: 'Qualquer um dos pilares',
  },
  {
    id: 'autoridade',
    nome: 'Autoridade técnica',
    curto: 'Autoridade',
    pilar: 'Autoridade técnica',
    descricao: 'Dicas, tutoriais, mitos x verdades, bastidores do processo — mostra que você domina o assunto.',
  },
  {
    id: 'conexao',
    nome: 'Conexão humana',
    curto: 'Conexão',
    pilar: 'Conexão humana',
    descricao: 'Origem, valores, desafios superados, rotina — mostra quem está por trás da marca.',
  },
  {
    id: 'prova',
    nome: 'Prova social',
    curto: 'Prova social',
    pilar: 'Prova social',
    descricao: 'Depoimentos, números, transformações, entregas — mostra que o que você faz funciona.',
  },
  {
    id: 'posicionamento',
    nome: 'Posicionamento',
    curto: 'Posicionamento',
    pilar: 'Posicionamento',
    descricao: 'Opiniões, convicções e o que você defende no seu mercado — mostra no que você acredita.',
  },
  {
    id: 'entrega',
    nome: 'Entrega marcante',
    curto: 'Entrega',
    pilar: 'Entrega marcante',
    descricao: 'Bônus: mostra na prática o cuidado que você tem com quem já é seu cliente.',
  },
]

/** Uma ideia pode ter mais de um pilar, escrito como "Conexão humana + Posicionamento". */
export function pilaresDe(ideia) {
  return ideia.pilar.split(' + ')
}

export function ideiasDa(categoriaId) {
  const cat = CATEGORIAS.find((c) => c.id === categoriaId)
  if (!cat || !cat.pilar) return ideias
  return ideias.filter((i) => pilaresDe(i).includes(cat.pilar))
}

export function porDia(dia) {
  return ideias.find((i) => i.dia === dia)
}

/**
 * Sorteio com memória única para todas as categorias: uma ideia já vista
 * não volta — nem trocando de categoria — até a categoria atual se esgotar.
 * Aí só as vistas daquela categoria são liberadas, e a ideia na tela nunca
 * sai duas vezes seguidas.
 */
export function criarSorteio() {
  const vistas = new Set()
  return {
    sortear(categoriaId, atual) {
      const daCategoria = ideiasDa(categoriaId)
      let candidatas = daCategoria.filter((i) => !vistas.has(i.dia) && i.dia !== atual)
      if (candidatas.length === 0) {
        daCategoria.forEach((i) => vistas.delete(i.dia))
        candidatas = daCategoria.filter((i) => i.dia !== atual)
      }
      if (candidatas.length === 0) candidatas = daCategoria
      const escolhida = candidatas[Math.floor(Math.random() * candidatas.length)]
      vistas.add(escolhida.dia)
      return escolhida
    },
    marcarVista(dia) {
      vistas.add(dia)
    },
  }
}

/** Quebra o texto em trechos comuns e marcadores entre colchetes (ex.: [produto/serviço]). */
export function trechos(texto) {
  return texto
    .split(/(\[[^\]]+\])/g)
    .filter(Boolean)
    .map((valor) => ({ tipo: /^\[[^\]]+\]$/.test(valor) ? 'marcador' : 'texto', valor }))
}

/* ───────────── Orientações do guia (págs. 3 e 4 do PDF) ───────────── */

/** "Se você está começando agora": o que usar no lugar do que ainda não existe. */
export const SEM_CLIENTE = {
  depoimento: 'No lugar do depoimento, mostre o seu processo e explique o padrão de qualidade que você garante.',
  numeros: 'No lugar dos números de clientes, use números de dedicação: horas de estudo, testes feitos, tempo de preparo.',
  cliente: 'No lugar do cliente, use um trabalho seu de demonstração, feito para o portfólio.',
}

export const STORY_SEM_FEEDBACK = 'No story, troque o feedback por um bastidor rápido do seu processo.'

export const REGULADA =
  'Saúde, direito, contabilidade e outras profissões regulamentadas têm regras próprias para depoimento, antes e depois e gravação de atendimento. Confira no site do seu conselho — ou troque por conteúdo educativo sobre o mesmo tema.'

export const ADAPTAR = [
  {
    tipo: 'Produto físico',
    texto: 'Use tudo literalmente. “Bastidores” é a produção; “entrega” é a embalagem chegando na casa do cliente; “material” é a matéria-prima.',
  },
  {
    tipo: 'Serviço',
    texto: '“Bastidores” é a preparação antes do cliente chegar, o estudo do caso, a organização da agenda. “Entrega” é o resultado final e a forma como a pessoa é atendida. “Material” são suas ferramentas, softwares e métodos.',
  },
  {
    tipo: 'Produto digital',
    texto: '“Bastidores” é a gravação, a edição, a escrita. “Entrega” é a plataforma, o suporte, o acesso. “Material” é a pesquisa e a metodologia por trás do conteúdo.',
  },
]

/** Dicas de "começando agora" que se aplicam a esta ideia (post e/ou story). */
export function dicasComecando(ideia) {
  return [
    ideia.semCliente && SEM_CLIENTE[ideia.semCliente],
    ideia.story.tipo === 'Reposte um feedback' && STORY_SEM_FEEDBACK,
  ].filter(Boolean)
}

/**
 * O story vem em dois formatos: o do guia (título + passos numerados) e o
 * de texto livre das ideias escritas depois (`texto`, com quebras de linha).
 */
function textosDoStory(story) {
  return [story.titulo, ...(story.passos ?? []), story.texto].filter(Boolean)
}

export function temMarcador(ideia) {
  const tudo = [ideia.titulo, ideia.legenda, ...ideia.passos, ...textosDoStory(ideia.story)].join(' ')
  return /\[[^\]]+\]/.test(tudo)
}

/** Versão em texto puro, para colar no bloco de notas, no Notion ou no WhatsApp. */
export function comoTexto(ideia) {
  const numerar = (lista) => lista.map((p, i) => `${i + 1}. ${p}`).join('\n')
  const { story } = ideia
  const comecando = dicasComecando(ideia)
  const bloco = (titulo, ...linhas) => ['', titulo, ...linhas]
  return [
    ideia.titulo,
    [ideia.pilar, ideia.formato].filter(Boolean).join(' · '),
    ...(ideia.passos.length ? bloco('PASSO A PASSO DE PRODUÇÃO', numerar(ideia.passos)) : []),
    ...bloco('A LEGENDA', ideia.legenda),
    ...bloco(
      ['STORIES DO DIA', story.tipo].filter(Boolean).join(' · '),
      ...(story.texto ? [story.texto] : [story.titulo, numerar(story.passos)]),
    ),
    ...(comecando.length ? bloco('COMEÇANDO AGORA?', comecando.join(' ')) : []),
    ...(ideia.regulada ? bloco('PROFISSÃO REGULAMENTADA?', REGULADA) : []),
  ].join('\n')
}
