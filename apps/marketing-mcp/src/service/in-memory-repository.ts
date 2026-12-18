import type { Brand } from "@/domain/brand";
import type { BrandRepository } from "@/service/ports";

/** A BrandRepository in memory, for unit tests. */
export class InMemoryBrandRepository implements BrandRepository {
  migrations = 0;
  saves: { brand: Brand; user: string }[] = [];
  /** Errors that the next calls throw, in order. */
  failures: Error[] = [];

  constructor(public stored?: unknown) {}

  async migrate() {
    this.fail();
    this.migrations++;
  }

  async get(): Promise<unknown> {
    this.fail();
    return structuredClone(this.stored);
  }

  async save(brand: Brand, user: string) {
    this.fail();
    this.stored = structuredClone(brand);
    this.saves.push({ brand, user });
  }

  private fail() {
    const error = this.failures.shift();
    if (error) throw error;
  }
}
