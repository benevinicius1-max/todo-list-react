class TituloInvalidoError extends Error {
  constructor(mensagem = 'Informe o título da tarefa.') {
    super(mensagem)
    this.name = 'TituloInvalidoError'
  }
}

class Tarefa {
  #titulo
  #prioridade
  #status
  #concluidoEm

  constructor(titulo, prioridade = 'media') {
    if (!titulo.trim()) throw new TituloInvalidoError()
    this.#titulo = titulo.trim()
    this.#prioridade = prioridade
    this.#status = 'pendente'
    this.#concluidoEm = null
  }

  get titulo() {
    return this.#titulo
  }

  get prioridade() {
    return this.#prioridade
  }

  get status() {
    return this.#status
  }

  get concluidoEm() {
    return this.#concluidoEm
  }

  get estaConcluida() {
    return this.#status === 'concluida'
  }

  concluir() {
    if (this.estaConcluida) return
    this.#status = 'concluida'
    this.#concluidoEm = new Date().toISOString()
  }

  reabrir() {
    this.#status = 'pendente'
    this.#concluidoEm = null
  }

  toString() {
    return `[${this.#status}] ${this.#titulo} (${this.#prioridade})`
  }

  toJSON() {
    return {
      titulo: this.#titulo,
      prioridade: this.#prioridade,
      status: this.#status,
      concluidoEm: this.#concluidoEm,
    }
  }
}

class TarefaComPrazo extends Tarefa {
  #prazo

  constructor(titulo, prioridade, prazo) {
    super(titulo, prioridade)
    this.#prazo = prazo
  }

  get prazo() {
    return this.#prazo
  }

  estaAtrasada() {
    if (this.estaConcluida) return false
    const hoje = new Date()
    hoje.setHours(0, 0, 0, 0)
    return new Date(`${this.#prazo}T00:00:00`) < hoje
  }

  toString() {
    const atraso = this.estaAtrasada() ? ' — ATRASADA' : ''
    return `${super.toString()} — prazo ${this.#prazo}${atraso}`
  }
}

const estudar = new Tarefa(' Estudar React ', 'alta')
const pao = new Tarefa('Comprar pão')

console.log(estudar.titulo) // 'Estudar React' (o construtor tirou os espaços)
console.log(pao.prioridade) // 'media' (o valor padrão)
console.log(estudar.estaConcluida) // false

try {
  estudar.titulo = 'Outro título'
} catch (e) {
  console.log('Não deu para trocar:', e.message)
}

console.log(JSON.stringify([estudar, pao]))

estudar.concluir()
const primeiraData = estudar.concluidoEm
estudar.concluir()
console.log(estudar.status, primeiraData === estudar.concluidoEm) // 'concluida' true

estudar.reabrir()
console.log(estudar.status, estudar.concluidoEm) // 'pendente' null

const proposta = new TarefaComPrazo('Revisar proposta do cliente', 'urgente', '2026-01-05')

console.log(proposta instanceof TarefaComPrazo, proposta instanceof Tarefa) // true true
console.log(proposta.titulo, proposta.estaAtrasada()) // o getter veio da mãe

const lista = [pao, proposta]
lista.forEach((tarefa) => console.log(tarefa.toString()))

try {
  new Tarefa(' ')
} catch (e) {
  console.log(e.name, '-', e.message)
  console.log(e instanceof TituloInvalidoError, e instanceof Error) // true true
}