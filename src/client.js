import grpc from "@grpc/grpc-js";
import protoLoader from "@grpc/proto-loader";
import { join } from "path";

const PROTO_PATH = join(__dirname, "todo.proto");
const packageDef = protoLoader.loadSync(PROTO_PATH, {});

const grpcObject = grpc.loadPackageDefinition(packageDef);
const todoPackage = grpcObject.todoPackage;

const text = process.argv[2] ?? "me";
const client = new todoPackage.Todo(
  "localhost:4000",
  grpc.credentials.createInsecure(),
);

client.createTodo(
  {
    id: -2,
    text: text,
  },
  (_err, response) => {
    console.log("Received from server " + JSON.stringify(response));
  },
);

client.readTodos({}, (err, response) => {
  // console.log("Received from server", JSON.stringify(response));
  if (response.items) response.items.forEach((a) => console.log(a.text));
});

const call = client.readTodosStream();
call.on("data", (item) => {
  console.log("received item from server" + JSON.stringify(item));
});
call.on("end", (e) => console.log("server done!"));
