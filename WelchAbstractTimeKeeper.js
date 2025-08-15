import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  Button,
  Input,
  Textarea,
  Select,
  SelectItem,
  Label,
} from "@/components/ui";

const timeOptions = [0.25, 0.5, 0.75, 1, 1.25, 1.5];

export default function ClientTimeTracker() {
  const [clients, setClients] = useState([]);
  const [newClient, setNewClient] = useState("");
  const [selectedClient, setSelectedClient] = useState("");
  const [selectedTime, setSelectedTime] = useState(null);
  const [customTime, setCustomTime] = useState("");
  const [note, setNote] = useState("");
  const [logs, setLogs] = useState({});

  useEffect(() => {
    const storedClients = JSON.parse(localStorage.getItem("clients")) || [];
    const storedLogs = JSON.parse(localStorage.getItem("logs")) || {};
    setClients(storedClients);
    setLogs(storedLogs);
  }, []);

  useEffect(() => {
    localStorage.setItem("clients", JSON.stringify(clients));
    localStorage.setItem("logs", JSON.stringify(logs));
  }, [clients, logs]);

  const addLog = () => {
    if (!selectedClient) return;
    const time = selectedTime || parseFloat(customTime);
    if (!time) return;

    const newLog = { time, note, date: new Date().toISOString() };
    setLogs((prevLogs) => {
      const updatedLogs = {
        ...prevLogs,
        [selectedClient]: [...(prevLogs[selectedClient] || []), newLog],
      };
      return updatedLogs;
    });

    setSelectedTime(null);
    setCustomTime("");
    setNote("");
  };

  const getTotalTime = (client) => {
    return (logs[client] || []).reduce((sum, log) => sum + log.time, 0).toFixed(2);
  };

  const addClient = () => {
    if (newClient && !clients.includes(newClient)) {
      setClients([...clients, newClient]);
      setNewClient("");
    }
  };

  const exportLogs = () => {
    const summary = clients.map((client) => {
      const total = getTotalTime(client);
      return `${client}: ${total} hrs`;
    }).join("\n");
    const blob = new Blob([summary], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "monthly_summary.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  const deleteClient = (client) => {
    const updatedClients = clients.filter((c) => c !== client);
    const updatedLogs = { ...logs };
    delete updatedLogs[client];
    setClients(updatedClients);
    setLogs(updatedLogs);
  };

  return (
    <div className="p-4 max-w-xl mx-auto space-y-6">
      <Card>
        <CardContent className="space-y-4">
          <Label>Add New Client</Label>
          <div className="flex gap-2">
            <Input
              placeholder="New client name"
              value={newClient}
              onChange={(e) => setNewClient(e.target.value)}
            />
            <Button onClick={addClient}>Add</Button>
          </div>

          <Label>Choose Client</Label>
          <Select value={selectedClient} onValueChange={setSelectedClient}>
            {clients.map((client, i) => (
              <SelectItem key={i} value={client}>
                {client}
              </SelectItem>
            ))}
          </Select>

          <Label>Select Time</Label>
          <div className="flex flex-wrap gap-2">
            {timeOptions.map((time, i) => (
              <Button
                key={i}
                variant={selectedTime === time ? "default" : "outline"}
                onClick={() => {
                  setSelectedTime(time);
                  setCustomTime("");
                }}
              >
                {time} hr
              </Button>
            ))}
            <Input
              placeholder="Custom time (e.g., 2.25)"
              value={customTime}
              onChange={(e) => {
                setCustomTime(e.target.value);
                setSelectedTime(null);
              }}
              type="number"
              step="0.01"
              className="w-32"
            />
          </div>

          <Label>Notes</Label>
          <Textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Describe the work done"
          />

          <Button onClick={addLog}>Save Entry</Button>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <Button onClick={exportLogs}>Export Monthly Summary</Button>
        {clients.map((client, i) => (
          <Card key={i}>
            <CardContent className="space-y-2">
              <div className="flex justify-between items-center">
                <h2 className="font-bold text-lg">{client}</h2>
                <Button variant="destructive" onClick={() => deleteClient(client)}>
                  Delete
                </Button>
              </div>
              <p>Total Time: {getTotalTime(client)} hrs</p>
              <ul className="list-disc ml-4">
                {(logs[client] || []).map((log, idx) => (
                  <li key={idx}>
                    {log.time} hr - {log.note} ({new Date(log.date).toLocaleDateString()})
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}