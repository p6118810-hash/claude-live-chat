export function formatHostType(type: "local" | "remote-public") {
  return type === "local" ? "本地主机" : "远程公共主机";
}

export function formatVisibility(type: "private" | "public") {
  return type === "private" ? "私有聊天室" : "公共聊天室";
}

export function formatRole(role: "user" | "system" | "agent") {
  if (role === "user") return "用户";
  if (role === "agent") return "Claude/Agent";
  return "系统";
}
