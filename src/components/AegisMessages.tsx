import React, { useState, useEffect, useRef } from "react";
import { 
  MessageSquare, 
  Send, 
  ShieldCheck, 
  Lock, 
  Unlock,
  Check, 
  CheckCheck, 
  Clock, 
  User, 
  Bot, 
  Sparkles, 
  ShieldAlert, 
  RefreshCw,
  AlertCircle,
  X
} from "lucide-react";
import { db, auth } from "../lib/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  doc, 
  updateDoc,
  serverTimestamp,
  getDocs
} from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { useOfflineSync } from "../lib/offlineSync";

interface Message {
  id: string;
  conversationId: string;
  senderId: string;
  receiverId: string;
  senderName: string;
  receiverName: string;
  content: string;
  ciphertext?: string; // For E2E simulation display
  timestamp: any;
  read: boolean;
  readAt?: string;
  isEncrypted: boolean;
  encryptionAlgorithm?: string;
}

interface AegisMessagesProps {
  user: any;
  role: string;
  onClose?: () => void;
}

// Medical specialists aligned with AegisCare
const PHYSICIANS = [
  {
    id: "phy-1",
    name: "Dr. Samantha Collins",
    specialty: "Interventional Cardiology",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    status: "online",
    responseLatency: "Replied 2m ago"
  },
  {
    id: "phy-2",
    name: "Dr. Alan Vance",
    specialty: "Pulmonology & Critical Care",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    status: "away",
    responseLatency: "Replies in 1h"
  },
  {
    id: "phy-3",
    name: "Dr. Layla Rahman",
    specialty: "Neurology & Sleep Physiology",
    avatar: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=200",
    status: "online",
    responseLatency: "Replied 10m ago"
  },
  {
    id: "phy-4",
    name: "Dr. Marcus Vance",
    specialty: "Preventive Medicine",
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=200",
    status: "online",
    responseLatency: "Active now"
  }
];

export const AegisMessages: React.FC<AegisMessagesProps> = ({ user, role, onClose }) => {
  const { addDocWithSync, updateDocWithSync } = useOfflineSync();
  const [selectedPhysician, setSelectedPhysician] = useState<typeof PHYSICIANS[0]>(PHYSICIANS[0]);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // E2E Encryption Simulation States
  const [isEncryptionActive, setIsEncryptionActive] = useState(true);
  const [selectedAlgorithm, setSelectedAlgorithm] = useState<"AES-256-GCM" | "ChaCha20-Poly1305">("AES-256-GCM");
  const [revealedCiphertextIds, setRevealedCiphertextIds] = useState<Record<string, boolean>>({});
  const [physicianTyping, setPhysicianTyping] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Get current user details
  const uid = user?.uid || "mock-patient";
  const displayName = user?.displayName || user?.email || "Aegis Patient";

  // Derive composite conversationId
  const conversationId = uid < selectedPhysician.id 
    ? `${uid}_${selectedPhysician.id}` 
    : `${selectedPhysician.id}_${uid}`;

  // Simple deterministically simulated encryption cipher helper
  const encryptSimulate = (text: string, algorithm: string) => {
    // Generate a simulated cryptographic hex-string
    const prefix = algorithm === "AES-256-GCM" ? "enc::aes-gcm::" : "enc::chacha20::";
    const encoded = btoa(unescape(encodeURIComponent(text)));
    const salt = Array.from({ length: 8 }, () => Math.floor(Math.random() * 16).toString(16)).join("");
    return `${prefix}${salt}::${encoded.slice(0, 15)}...[E2E Secured]`;
  };

  // Scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  // Real-time listener for messages in the conversation
  useEffect(() => {
    setLoading(true);
    setError(null);

    const messagesRef = collection(db, "messages");
    const q = query(
      messagesRef,
      where("conversationId", "==", conversationId),
      orderBy("timestamp", "asc")
    );

    // Attach real-time listener
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const chatMessages: Message[] = [];
      snapshot.forEach((docSnap) => {
        chatMessages.push({ id: docSnap.id, ...docSnap.data() } as Message);
      });
      setMessages(chatMessages);
      setLoading(false);
      
      // Update read receipts for incoming messages sent by the physician
      snapshot.docs.forEach(async (docSnap) => {
        const data = docSnap.data();
        if (data.senderId === selectedPhysician.id && !data.read) {
          try {
            const docRef = doc(db, "messages", docSnap.id);
            await updateDoc(docRef, {
              read: true,
              readAt: new Date().toISOString()
            });
          } catch (e) {
            console.warn("Could not auto-update read receipt", e);
          }
        }
      });
    }, (err) => {
      console.error("Firestore onSnapshot Chat Error:", err);
      setError("Syncing with cloud database failed. Falling back to local encrypted sandbox.");
      setLoading(false);
      
      // Load sandbox mock messages for the conversation
      const localKey = `aegis_local_chat_${conversationId}`;
      const saved = localStorage.getItem(localKey);
      if (saved) {
        setMessages(JSON.parse(saved));
      } else {
        // Pre-populate with a warm greeting from the doctor
        const initialGreet: Message = {
          id: "msg-greet",
          conversationId,
          senderId: selectedPhysician.id,
          receiverId: uid,
          senderName: selectedPhysician.name,
          receiverName: displayName,
          content: `Hello ${displayName}. I am ${selectedPhysician.name}. Your remote medical telemetry data is synced to my console in real-time. How can I assist you today?`,
          timestamp: new Date(Date.now() - 3600 * 1000).toISOString(),
          read: true,
          isEncrypted: true,
          encryptionAlgorithm: "AES-256-GCM"
        };
        setMessages([initialGreet]);
        localStorage.setItem(localKey, JSON.stringify([initialGreet]));
      }
    });

    return () => unsubscribe();
  }, [conversationId, selectedPhysician]);

  // Handle scrolling when messages change
  useEffect(() => {
    scrollToBottom();
  }, [messages, physicianTyping]);

  // Send a Message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const plainContent = inputText.trim();
    setInputText("");

    // Simulated Encryption values
    const cipherText = isEncryptionActive 
      ? encryptSimulate(plainContent, selectedAlgorithm)
      : undefined;

    const newMessageData: Omit<Message, "id"> = {
      conversationId,
      senderId: uid,
      receiverId: selectedPhysician.id,
      senderName: displayName,
      receiverName: selectedPhysician.name,
      content: plainContent,
      ciphertext: cipherText,
      timestamp: new Date().toISOString(), // ISO fallback for immediate UI sorting
      read: false,
      isEncrypted: isEncryptionActive,
      encryptionAlgorithm: isEncryptionActive ? selectedAlgorithm : undefined
    };

    try {
      if (auth.currentUser) {
        // Send to Cloud Firestore via Sync service
        const result = await addDocWithSync("messages", {
          ...newMessageData,
          timestamp: new Date().toISOString()
        });

        // If it was queued offline, append to local state immediately so user sees their message
        if (!result.synced) {
          const finalMsg: Message = { id: result.id, ...newMessageData };
          const updated = [...messages, finalMsg];
          setMessages(updated);
          localStorage.setItem(`aegis_local_chat_${conversationId}`, JSON.stringify(updated));
        }
      } else {
        // Local state simulate if offline/sandbox
        const createdId = `local-msg-${Date.now()}`;
        const finalMsg: Message = { id: createdId, ...newMessageData };
        const updated = [...messages, finalMsg];
        setMessages(updated);
        localStorage.setItem(`aegis_local_chat_${conversationId}`, JSON.stringify(updated));
      }

      // Simulate a realistic smart physician responder!
      triggerPhysicianResponse(plainContent);

    } catch (err) {
      console.error("Failed to send message:", err);
      // Fallback local save on write error
      const createdId = `local-msg-${Date.now()}`;
      const finalMsg: Message = { id: createdId, ...newMessageData };
      const updated = [...messages, finalMsg];
      setMessages(updated);
      localStorage.setItem(`aegis_local_chat_${conversationId}`, JSON.stringify(updated));
      triggerPhysicianResponse(plainContent);
    }
  };

  // Automated Responsive Doctor Simulator
  const triggerPhysicianResponse = (patientQuery: string) => {
    setPhysicianTyping(true);

    setTimeout(() => {
      let replyText = "";
      const queryLower = patientQuery.toLowerCase();

      // Simple clinical smart matching
      if (queryLower.includes("heart") || queryLower.includes("bpm") || queryLower.includes("pulse")) {
        replyText = `I am reviewing your live heart rate metrics. Everything appears stable, but please make sure to remain seated. If you experience any persistent palpitation, let me know.`;
      } else if (queryLower.includes("bp") || queryLower.includes("pressure") || queryLower.includes("hypertension")) {
        replyText = `Thank you for the update on your blood pressure. Continue monitoring it twice daily. Limit sodium intake and make sure you have taken any prescribed anti-hypertensives.`;
      } else if (queryLower.includes("fever") || queryLower.includes("temperature") || queryLower.includes("hot")) {
        replyText = `A body temperature above normal can indicate systemic inflammation. Stay thoroughly hydrated, monitor your SpO2, and rest. I will write a note in your file.`;
      } else if (queryLower.includes("hello") || queryLower.includes("hi") || queryLower.includes("hey")) {
        replyText = `Hello! I am actively reviewing your remote medical dashboard. How is your physical pacing and breathing feeling today?`;
      } else {
        replyText = `Understood. I have securely logged your comments in your clinical profile. I am continuously monitoring your remote Aegis telemetry telemetry streams. Let's touch base during our scheduled consult.`;
      }

      const replyCipher = isEncryptionActive 
        ? encryptSimulate(replyText, selectedAlgorithm)
        : undefined;

      const replyMessage: Omit<Message, "id"> = {
        conversationId,
        senderId: selectedPhysician.id,
        receiverId: uid,
        senderName: selectedPhysician.name,
        receiverName: displayName,
        content: replyText,
        ciphertext: replyCipher,
        timestamp: new Date().toISOString(),
        read: true,
        isEncrypted: isEncryptionActive,
        encryptionAlgorithm: isEncryptionActive ? selectedAlgorithm : undefined
      };

      // Save reply
      if (auth.currentUser) {
        addDoc(collection(db, "messages"), {
          ...replyMessage,
          timestamp: serverTimestamp()
        }).catch((e) => console.error("Error writing simulated reply:", e));
      } else {
        const createdId = `local-reply-${Date.now()}`;
        const finalReply: Message = { id: createdId, ...replyMessage };
        const savedMessages = [...messages];
        // We need to fetch latest local list in case multiple messages were sent
        const localKey = `aegis_local_chat_${conversationId}`;
        const currentSaved = localStorage.getItem(localKey);
        const currentList = currentSaved ? JSON.parse(currentSaved) : savedMessages;
        const updated = [...currentList, finalReply];
        setMessages(updated);
        localStorage.setItem(localKey, JSON.stringify(updated));
      }

      setPhysicianTyping(false);
    }, 2000);
  };

  // Toggle revealing raw database ciphertext
  const toggleRevealCiphertext = (id: string) => {
    setRevealedCiphertextIds(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  // Format message timestamp
  const formatTime = (timeStr: string | any) => {
    if (!timeStr) return "...";
    try {
      const date = typeof timeStr === "string" 
        ? new Date(timeStr) 
        : timeStr.toDate ? timeStr.toDate() : new Date();
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } catch {
      return "...";
    }
  };

  return (
    <div className="space-y-6">
      {/* Messages Header Bar */}
      <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
            <MessageSquare className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900 tracking-tight uppercase">Secure Clinical Chat</h2>
            <p className="text-[10px] text-slate-400 font-mono">End-to-end encrypted direct messaging with active physicians</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="flex h-8 w-8 items-center justify-center rounded-full bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all border border-slate-200 cursor-pointer"
            title="Return to Core Dashboard"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 h-[calc(100vh-210px)] min-h-[550px] max-h-[800px]">
      
      {/* 1. Physicians Directory Panel (1/4 width) */}
      <div className="lg:col-span-1 bg-white border border-slate-200 rounded-3xl p-5 flex flex-col justify-between shadow-sm">
        <div className="space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-100">
            <div className="p-1.5 bg-blue-50 text-blue-600 rounded-lg">
              <MessageSquare className="h-4.5 w-4.5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wide">Physicians</h3>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Aegis Care Staff</p>
            </div>
          </div>

          <div className="space-y-2.5 overflow-y-auto max-h-[380px] pr-1">
            {PHYSICIANS.map((physician) => {
              const isSelected = selectedPhysician.id === physician.id;
              return (
                <div
                  key={physician.id}
                  onClick={() => setSelectedPhysician(physician)}
                  className={`p-3 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                    isSelected 
                      ? "bg-blue-50/30 border-blue-600 shadow-sm" 
                      : "bg-slate-50/50 hover:bg-slate-50 border-slate-150"
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className="relative">
                      <img 
                        src={physician.avatar} 
                        alt={physician.name} 
                        className="h-10 w-10 rounded-xl object-cover border border-slate-200"
                        referrerPolicy="no-referrer"
                      />
                      <span className={`absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white ${
                        physician.status === "online" ? "bg-emerald-500" : "bg-amber-400"
                      }`} />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-tight">{physician.name}</h4>
                      <p className="text-[10px] text-slate-500 mt-0.5">{physician.specialty}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-mono text-slate-400 shrink-0 font-semibold">{physician.responseLatency}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* E2E Simulation Settings Panel */}
        <div className="mt-6 pt-5 border-t border-slate-150 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-mono font-bold uppercase text-slate-400 tracking-wider">E2E Cryptography</span>
            <span className={`text-[9px] font-bold rounded-full px-2 py-0.5 border flex items-center gap-1 ${
              isEncryptionActive 
                ? "bg-emerald-50 border-emerald-100 text-emerald-600" 
                : "bg-rose-50 border-rose-100 text-rose-600"
            }`}>
              {isEncryptionActive ? <Lock className="h-2.5 w-2.5" /> : <Unlock className="h-2.5 w-2.5" />}
              <span>{isEncryptionActive ? "SECURE" : "INSECURE"}</span>
            </span>
          </div>

          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/60 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-semibold text-slate-700">Simulate Encryption</label>
              <button
                onClick={() => setIsEncryptionActive(!isEncryptionActive)}
                className={`relative inline-flex h-5 w-9 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                  isEncryptionActive ? "bg-emerald-500" : "bg-slate-300"
                }`}
              >
                <span className={`pointer-events-none inline-block h-4 w-4 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                  isEncryptionActive ? "translate-x-4" : "translate-x-0"
                }`} />
              </button>
            </div>

            {isEncryptionActive && (
              <div className="space-y-1.5 pt-1.5 border-t border-slate-200/50">
                <span className="text-[9px] font-mono text-slate-400 uppercase font-bold">Standard algorithm</span>
                <div className="grid grid-cols-2 gap-1 bg-white p-0.5 rounded-lg border border-slate-200">
                  <button
                    onClick={() => setSelectedAlgorithm("AES-256-GCM")}
                    className={`text-[9px] font-bold py-1 rounded transition-all cursor-pointer ${
                      selectedAlgorithm === "AES-256-GCM" 
                        ? "bg-slate-900 text-white" 
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    AES-GCM
                  </button>
                  <button
                    onClick={() => setSelectedAlgorithm("ChaCha20-Poly1305")}
                    className={`text-[9px] font-bold py-1 rounded transition-all cursor-pointer ${
                      selectedAlgorithm === "ChaCha20-Poly1305" 
                        ? "bg-slate-900 text-white" 
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    ChaCha20
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 2. Active Chat & Telemetry Context (3/4 width) */}
      <div className="lg:col-span-3 bg-white border border-slate-200 rounded-3xl flex flex-col justify-between overflow-hidden shadow-sm relative">
        
        {/* Chat Area Header */}
        <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center space-x-3">
            <img 
              src={selectedPhysician.avatar} 
              alt={selectedPhysician.name} 
              className="h-10 w-10 rounded-xl object-cover border border-slate-200"
              referrerPolicy="no-referrer"
            />
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="text-xs font-bold text-slate-900">{selectedPhysician.name}</h3>
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              </div>
              <p className="text-[10px] font-semibold text-slate-500 mt-0.5">{selectedPhysician.specialty}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="hidden sm:inline-flex items-center space-x-1 text-[9px] font-mono font-bold uppercase text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md border border-slate-200">
              <ShieldCheck className="h-3.5 w-3.5 text-blue-600" />
              <span>Secure Telemetry Feed</span>
            </span>
          </div>
        </div>

        {/* Sync/Error Warning Banner */}
        {error && (
          <div className="px-4 py-2 bg-rose-50 border-b border-rose-100 text-rose-700 text-[10px] font-semibold flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <AlertCircle className="h-3.5 w-3.5" />
              {error}
            </span>
          </div>
        )}

        {/* Messages List Area */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-slate-50/10">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full space-y-2">
              <RefreshCw className="h-6 w-6 text-blue-600 animate-spin" />
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">Securing chat socket...</p>
            </div>
          ) : messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center p-8 space-y-3">
              <div className="h-12 w-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <MessageSquare className="h-6 w-6" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wide">No message history</h4>
                <p className="text-[11px] text-slate-500 mt-1 max-w-xs mx-auto leading-relaxed">
                  Start a private real-time consultation by writing your medical questions or outlining current symptoms below.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isMe = msg.senderId === uid;
                const showCipher = revealedCiphertextIds[msg.id];
                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${isMe ? "items-end" : "items-start"}`}
                  >
                    <div className="flex items-center space-x-1.5 mb-1 text-[10px] font-semibold text-slate-400">
                      <span>{isMe ? "You" : msg.senderName}</span>
                      <span className="text-[9px]">•</span>
                      <span>{formatTime(msg.timestamp)}</span>
                    </div>

                    <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 shadow-sm text-xs relative ${
                      isMe 
                        ? "bg-slate-900 text-white rounded-tr-none" 
                        : "bg-white text-slate-800 border border-slate-150 rounded-tl-none"
                    }`}>
                      
                      {/* E2E Secure Lock indicator */}
                      {msg.isEncrypted && (
                        <div className="absolute top-2.5 right-2 flex items-center space-x-1 opacity-40 hover:opacity-100 transition-all cursor-pointer"
                          onClick={() => toggleRevealCiphertext(msg.id)}
                          title="Click to reveal encrypted DB representation"
                        >
                          <Lock className="h-2.5 w-2.5" />
                        </div>
                      )}

                      {/* Content representation */}
                      {showCipher ? (
                        <div className="font-mono text-[10px] text-blue-400 leading-relaxed break-all bg-slate-950 p-2 rounded-lg border border-blue-900/30">
                          <span className="text-slate-500 block text-[8px] uppercase tracking-wider mb-1">Firestore Ciphertext:</span>
                          {msg.ciphertext || encryptSimulate(msg.content, msg.encryptionAlgorithm || "AES-256-GCM")}
                        </div>
                      ) : (
                        <p className="leading-relaxed font-medium pr-3">{msg.content}</p>
                      )}

                      {/* Decryption status toggle action */}
                      {msg.isEncrypted && (
                        <div className="mt-1.5 pt-1 border-t border-slate-200/30 flex justify-between items-center">
                          <span className="text-[8px] font-mono text-slate-400 uppercase tracking-widest flex items-center gap-1 font-bold">
                            <ShieldCheck className="h-2.5 w-2.5 text-blue-500" />
                            {msg.encryptionAlgorithm || "AES-256-GCM"} Decrypted
                          </span>
                          <button
                            onClick={() => toggleRevealCiphertext(msg.id)}
                            className="text-[8px] font-mono text-blue-500 hover:underline font-bold"
                          >
                            {showCipher ? "View Decrypted Plaintext" : "View DB Ciphertext"}
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Read Receipts and confirmation */}
                    {isMe && (
                      <div className="flex items-center space-x-1.5 mt-1 text-[9px] font-mono text-slate-400 font-bold uppercase">
                        {msg.read ? (
                          <>
                            <span className="text-emerald-600 flex items-center gap-0.5 font-bold">
                              <CheckCheck className="h-3 w-3" />
                              READ
                            </span>
                            {msg.readAt && (
                              <span>at {formatTime(msg.readAt)}</span>
                            )}
                          </>
                        ) : (
                          <span className="flex items-center gap-0.5">
                            <Check className="h-3 w-3" />
                            SENT
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing simulation */}
              {physicianTyping && (
                <div className="flex flex-col items-start">
                  <div className="flex items-center space-x-1.5 mb-1 text-[10px] font-semibold text-slate-400">
                    <span>{selectedPhysician.name}</span>
                    <span className="text-[9px]">•</span>
                    <span className="italic">typing...</span>
                  </div>
                  <div className="bg-white text-slate-500 border border-slate-150 rounded-2xl rounded-tl-none px-4 py-2.5 flex items-center space-x-1 shadow-sm">
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce" />
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.2s]" />
                    <span className="h-1.5 w-1.5 bg-slate-400 rounded-full animate-bounce [animation-delay:0.4s]" />
                  </div>
                </div>
              )}
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Messaging Input Area Form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-100 bg-slate-50/30 flex items-center gap-3">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder={`Message ${selectedPhysician.name} securely...`}
            className="flex-1 h-11 px-4 text-xs bg-white border border-slate-200 hover:border-slate-300 focus:border-slate-900 focus:bg-white outline-none rounded-xl transition-all font-medium"
          />
          <button
            type="submit"
            className="h-11 w-11 bg-slate-900 hover:bg-black text-white rounded-xl flex items-center justify-center transition-all cursor-pointer hover:scale-105 shadow-sm"
            title="Send Encrypted Message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>
    </div>
    </div>
  );
};
