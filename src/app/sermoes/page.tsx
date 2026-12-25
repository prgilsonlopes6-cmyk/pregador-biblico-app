
"use client";

import Link from "next/link";
import { useState, useEffect } from "react";

interface Sermon {
  id: number;
  title: string;
  content: string;
  created_at: string;
}

export default function Sermoes() {
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [id, setId] = useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");

  

  // Estados do Pregador Mestre
  const [masterTopic, setMasterTopic] = useState("");
  const [masterMode, setMasterMode] = useState("expositivo");
  const [masterDuration, setMasterDuration] = useState("45");
  const [isMasterGenerating, setIsMasterGenerating] = useState(false);

  useEffect(() => {
    const savedSermons = localStorage.getItem("pregador_sermoes");
    if (savedSermons) {
      try {
        setSermons(JSON.parse(savedSermons));
      } catch {
        console.error("Erro ao carregar sermões salvos.");
