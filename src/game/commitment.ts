import { generateKeyHex, hmacSha256Hex, verifyHmac } from "./hmac";
import type { Move } from "./types";

export interface Reveal {
  keyHex: string;
  move: Move;
  hmacHex: string;
}

export class ComputerCommitment {
  readonly #keyHex: string;
  readonly #move: Move;
  readonly #hmacHex: string;

  private constructor(keyHex: string, move: Move, hmacHex: string) {
    this.#keyHex = keyHex;
    this.#move = move;
    this.#hmacHex = hmacHex;
  }

  static async create(move: Move): Promise<ComputerCommitment> {
    const keyHex = generateKeyHex();
    const hmacHex = await hmacSha256Hex(keyHex, move.name);
    return new ComputerCommitment(keyHex, move, hmacHex);
  }

  get hmacHex(): string {
    return this.#hmacHex;
  }

  reveal(): Reveal {
    return {
      keyHex: this.#keyHex,
      move: this.#move,
      hmacHex: this.#hmacHex,
    };
  }

  static verify(
    keyHex: string,
    moveName: string,
    expectedHmaxHex: string,
  ): Promise<boolean> {
    return verifyHmac(keyHex.trim().toLowerCase(), moveName, expectedHmaxHex);
  }
}
