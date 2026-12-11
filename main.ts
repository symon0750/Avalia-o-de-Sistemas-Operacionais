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

//srtf
// Conjunto 1
const tarefasSRTF1: SRTF[] = [
    new SRTF("T1", 10, 5),
    new SRTF("T2", 30, 15),
    new SRTF("T3", 20, 10),
    new SRTF("T4", 40, 0)
];

// Conjunto 2
const tarefasSRTF2: SRTF[] = [
    new SRTF("TA", 10, 0),
    new SRTF("TB", 4, 1),
    new SRTF("TC", 3, 2)
];
// priop
// Conjunto 1
const tarefasPRIOP1: PRIOP[] = [
    new PRIOP("T1", 10, 5, 4),
    new PRIOP("T2", 30, 15, 2),
    new PRIOP("T3", 20, 10, 1),
    new PRIOP("T4", 40, 0, 3)
];

// Conjunto 2
const tarefasPRIOP2: PRIOP[] = [
    new PRIOP("TA", 10, 0, 2),
    new PRIOP("TB", 4, 1, 3),
    new PRIOP("TC", 3, 2, 1)
];
// round robin
// Conjunto 1
const tarefasRR1: RR[] = [
    new RR("T1", 10, 5),
    new RR("T2", 30, 15),
    new RR("T3", 20, 10),
    new RR("T4", 40, 0)
];

// Conjunto 2
const tarefasRR2: RR[] = [
    new RR("TA", 10, 0),
    new RR("TB", 4, 1),
    new RR("TC", 3, 2)
];

// SRTF
console.log("SRTF - Conjunto 1:", new ControleTarefas(tarefasSRTF1).executar());
console.log("SRTF - Conjunto 2:", new ControleTarefas(tarefasSRTF2).executar());

// PRIOP
console.log("PRIOP - Conjunto 1:", new ControleTarefas(tarefasPRIOP1).executar());
console.log("PRIOP - Conjunto 2:", new ControleTarefas(tarefasPRIOP2).executar());

// RR (Quantum = 2)
console.log("RR - Conjunto 1:", new ControleTarefas(tarefasRR1).executar(2));
console.log("RR - Conjunto 2:", new ControleTarefas(tarefasRR2).executar(2));
