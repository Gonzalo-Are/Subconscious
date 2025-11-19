type TypesenseCall =
  | { op: "delete"; filter: unknown }
  | { op: "upsert"; doc: unknown }
  | { op: "import"; docs: unknown[]; opts: unknown };

const calls: TypesenseCall[] = [];

class Documents {
  delete = async (_filter: unknown) => {
    calls.push({ op: "delete", filter: _filter });
    return {};
  };
  upsert = async (doc: unknown) => {
    calls.push({ op: "upsert", doc });
    return {};
  };
  import = async (_docs: unknown[], _opts: unknown) => {
    calls.push({ op: "import", docs: _docs, opts: _opts });
    return {};
  };
}

class Collection {
  documents() {
    return new Documents();
  }
}

class Client {
  collections(_name: string) {
    return new Collection();
  }
}

export default { Client, __calls: calls };
