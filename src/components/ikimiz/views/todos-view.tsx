"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ListTodo, Loader2, Plus, Sparkles, Trash2, User as UserIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { api } from "@/lib/api";
import { useIkimizStore } from "@/lib/store";
import type { TodoItem } from "@/lib/app-types";
import { formatTRShort } from "@/lib/dates";

function TodoRow({
  todo,
  onToggle,
  onDelete,
  busy,
}: {
  todo: TodoItem;
  onToggle: (todo: TodoItem) => void;
  onDelete: (id: string) => void;
  busy: boolean;
}) {
  const { me, couple } = useIkimizStore();
  const assigneeName =
    todo.assignedToId === me?.id
      ? "Benim görevim"
      : todo.assignedToId === couple?.partner?.id
        ? `${couple.partner.name}'in görevi`
        : null;
  const doneByName =
    todo.doneById === me?.id ? me.name : couple?.members.find((m) => m.id === todo.doneById)?.name;

  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, x: -24 }}
      transition={{ duration: 0.2 }}
    >
      <Card className={todo.isDone ? "opacity-60" : ""}>
        <CardContent className="p-3.5 flex items-start gap-3">
          <Checkbox
            checked={todo.isDone}
            onCheckedChange={() => onToggle(todo)}
            disabled={busy}
            className="mt-0.5"
            aria-label={todo.isDone ? "Geri al" : "Tamamla"}
          />
          <div className="flex-1 min-w-0">
            <p className={`text-sm font-medium leading-snug ${todo.isDone ? "line-through" : ""}`}>
              {todo.title}
            </p>
            {todo.note && <p className="mt-0.5 text-xs text-muted-foreground line-clamp-2">{todo.note}</p>}
            <div className="mt-1.5 flex items-center gap-2 flex-wrap">
              {todo.list === "hayal" && (
                <Badge variant="secondary" className="text-[10px] gap-1">
                  <Sparkles className="h-3 w-3" />
                  Hayal
                </Badge>
              )}
              {assigneeName && (
                <Badge variant="outline" className="text-[10px] gap-1">
                  <UserIcon className="h-3 w-3" />
                  {assigneeName}
                </Badge>
              )}
              {todo.isDone && todo.doneAt && (
                <span className="text-[10px] text-muted-foreground">
                  {doneByName ?? "Biri"} tamamladı · {formatTRShort(todo.doneAt)}
                </span>
              )}
            </div>
          </div>
          <Button
            variant="ghost"
            size="icon"
            className="h-8 w-8 shrink-0 text-muted-foreground hover:text-destructive"
            onClick={() => onDelete(todo.id)}
            aria-label="Sil"
          >
            <Trash2 className="h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    </motion.li>
  );
}

export function TodosView() {
  const { toast } = useToast();
  const { todos, me, couple, refreshTodos } = useIkimizStore();
  const [tab, setTab] = useState<"yapilacak" | "hayal" | "done">("yapilacak");
  const [title, setTitle] = useState("");
  const [assign, setAssign] = useState<string>("anyone");
  const [adding, setAdding] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const listTodos = todos ?? [];

  const activeList =
    tab === "done"
      ? listTodos.filter((t) => t.isDone)
      : listTodos.filter((t) => !t.isDone && t.list === tab);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    const trimmed = title.trim();
    if (trimmed.length < 2) {
      toast({ title: "Görev başlığı en az 2 karakter olmalı", variant: "destructive" });
      return;
    }
    setAdding(true);
    try {
      await api("/api/todos", {
        method: "POST",
        body: JSON.stringify({
          title: trimmed,
          list: tab === "hayal" ? "hayal" : "yapilacak",
          assignedToId: assign === "anyone" ? null : assign,
        }),
      });
      setTitle("");
      await refreshTodos();
      toast({ title: "Göreve eklendi", description: "İkinizden biri üstlensin." });
    } catch (err) {
      toast({
        title: "Eklenemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setAdding(false);
    }
  }

  async function handleToggle(todo: TodoItem) {
    setBusyId(todo.id);
    try {
      await api(`/api/todos/${todo.id}`, {
        method: "PATCH",
        body: JSON.stringify({ isDone: !todo.isDone }),
      });
      await refreshTodos();
    } catch (err) {
      toast({
        title: "Tamamlanamadı",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(id: string) {
    setBusyId(id);
    try {
      await api(`/api/todos/${id}`, { method: "DELETE" });
      await refreshTodos();
    } catch (err) {
      toast({
        title: "Silinemedi",
        description: err instanceof Error ? err.message : "Tekrar dene.",
        variant: "destructive",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold flex items-center gap-2">
          <ListTodo className="h-6 w-6 text-primary" />
          Yapılacaklar
        </h1>
        <p className="text-muted-foreground text-sm mt-1">
          Ortak görevleriniz, hayal listeniz ve tamamladıklarınız. Hepsi ikinizin.
        </p>
      </div>

      <Tabs value={tab} onValueChange={(v) => setTab(v as typeof tab)}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="yapilacak">Yapılacaklar</TabsTrigger>
          <TabsTrigger value="hayal">Hayal Listem</TabsTrigger>
          <TabsTrigger value="done">Tamamlananlar</TabsTrigger>
        </TabsList>
      </Tabs>

      {tab !== "done" && (
        <form onSubmit={handleAdd} className="flex gap-2">
          <Input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder={tab === "hayal" ? "Bir hayal ekle: 'Kapadokya'da balon turu'..." : "Yeni görev..."}
            maxLength={120}
          />
          {couple?.partner && (
            <Select value={assign} onValueChange={setAssign}>
              <SelectTrigger className="w-36 shrink-0" aria-label="Atanan kişi">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="anyone">Herkim</SelectItem>
                <SelectItem value={me?.id ?? "me"}>Bana</SelectItem>
                <SelectItem value={couple.partner.id}>{couple.partner.name}'a</SelectItem>
              </SelectContent>
            </Select>
          )}
          <Button type="submit" disabled={adding} className="shrink-0">
            {adding ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Ekle
          </Button>
        </form>
      )}

      <ul className="space-y-2.5">
        <AnimatePresence initial={false}>
          {activeList.map((todo) => (
            <TodoRow
              key={todo.id}
              todo={todo}
              onToggle={handleToggle}
              onDelete={handleDelete}
              busy={busyId === todo.id}
            />
          ))}
        </AnimatePresence>
      </ul>

      {activeList.length === 0 && (
        <Card className="border-dashed">
          <CardContent className="p-8 text-center text-muted-foreground">
            {tab === "yapilacak" && "Yapılacak listeniz bomboş. İlk görevinizi ekleyin."}
            {tab === "hayal" && (
              <span className="flex flex-col items-center gap-2">
                <Sparkles className="h-6 w-6 text-primary" />
                Hayal listeniz henüz boş. &ldquo;Bir gün mutlaka&rdquo; dediğiniz şeyleri buraya
                yazın.
              </span>
            )}
            {tab === "done" && (
              <span className="flex flex-col items-center gap-2">
                <Check className="h-6 w-6 text-primary" />
                Henüz tamamlanmış görev yok. İlk kutuyu birlikte işaretleyin.
              </span>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
