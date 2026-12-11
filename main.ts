class Politica {
    private _id: string;
    private _duracao: number;
    private _ingresso: number;

    constructor(id: string, duracao: number, ingresso: number) {
        this._id = id;
        this._duracao = duracao;
        this._ingresso = ingresso;
    }

    get id(): string {
        return this._id;
    }

    get duracao(): number {
        return this._duracao;
    }

    get ingresso(): number {
        return this._ingresso;
    }
}

class SRTF extends Politica {}

class PRIOP extends Politica {
    private _prioridade: number;

    constructor(id: string, duracao: number, ingresso: number, prioridade: number) {
        super(id, duracao, ingresso);
        this._prioridade = prioridade;
    }

    get prioridade(): number {
        return this._prioridade;
    }
}

class RR extends Politica {}

class ControleTarefas {
    private _tarefas: Politica[];

    constructor(tarefas: Politica[]) {
        this._tarefas = tarefas;
    }

    executar(quantum: number = 2) {
        let restantes = this._tarefas.map(tarefa => tarefa.duracao);
        let conclusoes: number[] = [];
        let tempo = 0;
        let concluidas = 0;

        // PRIORIDADE PREEMPTIVA
        if (this._tarefas[0] instanceof PRIOP) {
            while (concluidas < this._tarefas.length) {
                let escolhida = -1;
                let maiorPrioridade = -1;

                // Procura a tarefa pronta com maior prioridade.
                for (let i = 0; i < this._tarefas.length; i++) {
                    let tarefa = this._tarefas[i] as PRIOP;

                    if (tarefa.ingresso <= tempo && restantes[i] > 0) {
                        if (escolhida === -1 || tarefa.prioridade > maiorPrioridade) {
                            escolhida = i;
                            maiorPrioridade = tarefa.prioridade;
                        }
                    }
                }

                if (escolhida === -1) {
                    tempo++;
                } else {
                    restantes[escolhida]--;
                    tempo++;

                    if (restantes[escolhida] === 0) {
                        conclusoes[escolhida] = tempo;
                        concluidas++;
                    }
                }
            }
        }

        // ROUND ROBIN
        else if (this._tarefas[0] instanceof RR) {
            let fila: number[] = [];
            let adicionadas: boolean[] = this._tarefas.map(() => false);
            let atual = -1;
            let tempoQuantum = quantum;

            while (concluidas < this._tarefas.length) {
                // Coloca na fila as tarefas que já chegaram.
                for (let i = 0; i < this._tarefas.length; i++) {
                    if (this._tarefas[i].ingresso <= tempo && !adicionadas[i]) {
                        fila.push(i);
                        adicionadas[i] = true;
                    }
                }

                // Escolhe a próxima tarefa da fila.
                if (atual === -1) {
                    if (fila.length === 0) {
                        tempo++;
                        continue;
                    }

                    atual = fila.shift()!;
                    tempoQuantum = quantum;
                }

                // Executa a tarefa por uma unidade de tempo.
                restantes[atual]--;
                tempo++;
                tempoQuantum--;

                // Adiciona tarefas que chegaram durante a execução.
                for (let i = 0; i < this._tarefas.length; i++) {
                    if (this._tarefas[i].ingresso <= tempo && !adicionadas[i]) {
                        fila.push(i);
                        adicionadas[i] = true;
                    }
                }

                if (restantes[atual] === 0) {
                    conclusoes[atual] = tempo;
                    concluidas++;
                    atual = -1;
                } else if (tempoQuantum === 0) {
                    fila.push(atual);
                    atual = -1;
                }
            }
        }

        // SRTF
        else {
            while (concluidas < this._tarefas.length) {
                let escolhida = -1;

                // Procura a tarefa pronta com menor tempo restante.
                for (let i = 0; i < this._tarefas.length; i++) {
                    if (this._tarefas[i].ingresso <= tempo && restantes[i] > 0) {
                        if (escolhida === -1 || restantes[i] < restantes[escolhida]) {
                            escolhida = i;
                        }
                    }
                }

                if (escolhida === -1) {
                    tempo++;
                } else {
                    restantes[escolhida]--;
                    tempo++;

                    if (restantes[escolhida] === 0) {
                        conclusoes[escolhida] = tempo;
                        concluidas++;
                    }
                }
            }
        }

        // Calcula o tempo médio de vida e o tempo médio de espera.
        let totalVida = 0;
        let totalEspera = 0;

        for (let i = 0; i < this._tarefas.length; i++) {
            let vida = conclusoes[i] - this._tarefas[i].ingresso;
            let espera = vida - this._tarefas[i].duracao;

            totalVida += vida;
            totalEspera += espera;
        }

        return {
            tempoMedioVida: totalVida / this._tarefas.length,
            tempoMedioEspera: totalEspera / this._tarefas.length
        };
    }
}

// Preencha: id, duração e ingresso.
const tarefasSRTF: SRTF[] = [
    // new SRTF("t1", 5, 0)
    
    
];

// Preencha: id, duração, ingresso e prioridade.
const tarefasPRIOP: PRIOP[] = [
    // new PRIOP("t1", 5, 0, 2)
];

// Preencha: id, duração e ingresso. O quantum é informado em executar().
const tarefasRR: RR[] = [
    // new RR("t1", 5, 0)
];



let resultadoSRTF = new ControleTarefas(tarefasSRTF).executar();

let resultadoPRIOP = new ControleTarefas(tarefasPRIOP).executar();

let resultadoRR = new ControleTarefas(tarefasRR).executar(2);

console.log("SRTF:", resultadoSRTF);
console.log("PRIOP:", resultadoPRIOP);
console.log("RR:", resultadoRR);
