import { expect, test, vi, type Mock } from "vitest";
import { EntityService } from "../EntityService";
import { attachRelations } from "../relations";

const identifier = { entity: "node", bundle: "article" };

const createService = (user: string) => {
  const load = vi.fn(async (_identifier: unknown, id: string) => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    return { id, type: "user--user", attributes: { seenBy: user } };
  });
  return { load } as unknown as EntityService & { load: Mock };
};
const createRecord = (service: EntityService) =>
  attachRelations(
    {
      id: "1",
      type: "node--article",
      attributes: {},
      relationships: { author: { data: { type: "user--user", id: "7" } } },
    },
    service,
    identifier
  );

test("a relation that two users load at the same time is loaded for each", async () => {
  const [alice, bob] = [createService("alice"), createService("bob")];
  const [forAlice, forBob] = await Promise.all([
    createRecord(alice).rel("author").load(),
    createRecord(bob).rel("author").load(),
  ]);
  expect(forAlice[0].attributes.seenBy).toBe("alice");
  expect(forBob[0].attributes.seenBy).toBe("bob");
});

test("only the same load is shared", async () => {
  const service = createService("alice");
  const record = createRecord(service);
  await Promise.all([record.rel("author").load(), record.rel("author").load()]);
  expect(service.load).toHaveBeenCalledTimes(1);
  await Promise.all([
    record.rel("author").load(),
    record.rel("author").load({ jsonapi: { query: { include: "roles" } } }),
  ]);
  expect(service.load).toHaveBeenCalledTimes(3);
});

test("the entity type and bundle cannot change the path", () => {
  const paths: string[] = [];
  const service = new EntityService({
    getClientService: () => ({}),
    getConfigService: () => ({}),
  } as any).registerAdapter("jsonapi", (context) => {
    paths.push(context.basePath);
    return {} as any;
  });
  service.entity({ entity: "node", bundle: "a/../../user?x" });
  expect(paths).toEqual(["/jsonapi/node/a%2F..%2F..%2Fuser%3Fx"]);
  expect(() => service.entity({ entity: "..", bundle: "user" })).toThrow();
});
