import React, { useState, useEffect } from "react";
import { 
  Calendar, 
  Clock, 
  User, 
  Video, 
  MapPin, 
  MessageSquare, 
  FileText, 
  CheckCircle2, 
  X, 
  Loader2, 
  AlertCircle, 
  TrendingUp, 
  Sparkles,
  ChevronRight,
  ChevronLeft,
  Trash2,
  CalendarDays
} from "lucide-react";
import { Appointment, AppNotification } from "../types";
import { db, auth } from "../lib/firebase";
import { 
  collection, 
  addDoc, 
  query, 
  where, 
  getDocs, 
  doc, 
  updateDoc, 
  deleteDoc 
} from "firebase/firestore";
import { motion, AnimatePresence } from "motion/react";
import { useOfflineSync } from "../lib/offlineSync";
import { useToast } from "../context/ToastContext";

interface AegisAppointmentsProps {
  user: any;
  onClose?: () => void;
}

// Curated elite medical staff at Aegis
const PHYSICIANS = [
  {
    id: "phy-1",
    name: "Dr. Samantha Collins",
    specialty: "Interventional Cardiology",
    bio: "Primary cardiac supervisor at Aegis Clinical. Pioneer in high-frequency remote telemetry and preventive myocardial healthcare.",
    avatar: "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200",
    availability: ["Monday", "Wednesday", "Friday"],
    timeSlots: ["09:00 AM", "10:30 AM", "01:00 PM", "03:30 PM", "05:00 PM"]
  },
  {
    id: "phy-2",
    name: "Dr. Alan Vance",
    specialty: "Pulmonology & Critical Care",
    bio: "Chief consultant for Aegis Oxygenation Systems. Expert in acute respiratory distress syndromes and homeostatic cellular breathing.",
    avatar: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&q=80&w=200",
    availability: ["Tuesday", "Thursday"],
    timeSlots: ["08:30 AM", "11:00 AM", "02:00 PM", "04:30 PM"]
  },
  {
    id: "phy-3",
    name: "Dr. Layla Rahman",
    specialty: "Neurology & Sleep Physiology",
    bio: "Specialist in circadian rhythms, autonomic nervous system fatigue mapping, and AI-assisted neuro-diagnostics.",
    avatar: "https://images.unsplash.com/photo-1594824813573-246434de83fb?auto=format&fit=crop&q=80&w=200",
    availability: ["Monday", "Thursday", "Saturday"],
    timeSlots: ["10:00 AM", "11:30 AM", "01:30 PM", "03:00 PM", "06:00 PM"]
  },
  {
    id: "phy-4",
    name: "Dr. Marcus Vance",
    specialty: "Preventive Medicine & Longevity",
    bio: "Developer of the Aegis Homeostasis Metrics. Focuses on holistic lifestyle pacing, step metrics, and nutritional hydration index.",
    avatar: "https://images.unsplash.com/photo-1537368910025-700350fe46c7?auto=format&fit=crop&q=80&w=200",
    availability: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
    timeSlots: ["09:00 AM", "10:00 AM", "11:00 AM", "02:00 PM", "03:00 PM", "04:00 PM"]
  }
];

export const AegisAppointments: React.FC<AegisAppointmentsProps> = ({ 
  user, 
  onClose
}) => {
  const { addDocWithSync, deleteDocWithSync } = useOfflineSync();
  const { triggerToast } = useToast();

  // Navigation / Tab inside Appointments
  const [activeTab, setActiveTab] = useState<"book" | "calendar" | "my-bookings">("book");
  
  // List of booked appointments
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Booking states
  const [selectedPhysician, setSelectedPhysician] = useState<typeof PHYSICIANS[0] | null>(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTimeSlot, setBookingTimeSlot] = useState("");
  const [consultationType, setConsultationType] = useState<"video" | "in-person" | "chat">("video");
  const [consultationReason, setConsultationReason] = useState("");
  const [bookingSubmitting, setBookingSubmitting] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  // Calendar states
  const [calendarView, setCalendarView] = useState<"month" | "week">("month");
  const [currentCalendarDate, setCurrentCalendarDate] = useState(new Date());

  // Get current date formatted for date input "min" attribute
  const todayStr = new Date().toISOString().split("T")[0];

  // Fetch appointments from Firestore (or fallback to local storage if sandbox user)
  const fetchAppointments = async () => {
    setLoading(true);
    setError(null);
    try {
      // Check if real firebase auth current user is logged in
      if (auth.currentUser) {
        const appointmentsRef = collection(db, "appointments");
        const q = query(
          appointmentsRef, 
          where("uid", "==", auth.currentUser.uid)
        );
        const querySnapshot = await getDocs(q);
        const fetchedList: Appointment[] = [];
        querySnapshot.forEach((doc) => {
          fetchedList.push({ id: doc.id, ...doc.data() } as Appointment);
        });
        
        // Sort by date/time
        fetchedList.sort((a, b) => new Date(a.date + "T" + (convertTimeSlot(a.timeSlot))).getTime() - new Date(b.date + "T" + (convertTimeSlot(b.timeSlot))).getTime());
        setAppointments(fetchedList);
        localStorage.setItem(`aegis_local_appointments_${auth.currentUser.uid}`, JSON.stringify(fetchedList));
      } else {
        // Fallback to localStorage if guest/sandbox bypass role
        const guestUid = user?.uid || "mock-guest";
        const localData = localStorage.getItem(`aegis_local_appointments_${guestUid}`);
        if (localData) {
          setAppointments(JSON.parse(localData));
        } else {
          setAppointments([]);
        }
      }
    } catch (err: any) {
      console.error("Failed to load appointments:", err);
      setError("Failed to fetch records from Cloud database. Authenticate with a secure profile or check network rules.");
      
      // Secondary fallback to localStorage on network fail
      const guestUid = user?.uid || "mock-guest";
      const localData = localStorage.getItem(`aegis_local_appointments_${guestUid}`);
      if (localData) {
        setAppointments(JSON.parse(localData));
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAppointments();
  }, [user]);

  // Convert time string e.g. "09:00 AM" to "09:00" for comparison
  const convertTimeSlot = (slot: string) => {
    const [time, modifier] = slot.split(" ");
    let [hours, minutes] = time.split(":");
    if (hours === "12") {
      hours = "00";
    }
    if (modifier === "PM") {
      hours = String(parseInt(hours, 10) + 12);
    }
    return `${hours.padStart(2, "0")}:${minutes}`;
  };

  // Create a new appointment
  const handleScheduleAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPhysician || !bookingDate || !bookingTimeSlot || !consultationReason.trim()) {
      alert("Please fill in all details for your medical consultation.");
      return;
    }

    setBookingSubmitting(true);
    setError(null);

    const patientName = user?.displayName || user?.email || "Valued Aegis Patient";
    const patientUid = user?.uid || "mock-guest";

    const newAppointment: Omit<Appointment, "id"> = {
      uid: patientUid,
      patientName,
      physicianId: selectedPhysician.id,
      physicianName: selectedPhysician.name,
      physicianSpecialty: selectedPhysician.specialty,
      physicianAvatar: selectedPhysician.avatar,
      date: bookingDate,
      timeSlot: bookingTimeSlot,
      reason: consultationReason.trim(),
      type: consultationType,
      status: "scheduled",
      createdAt: new Date().toISOString()
    };

    try {
      let createdId = `local-${Date.now()}`;
      let isSynced = false;
      
      // Write to Cloud Firestore using Sync service
      if (auth.currentUser) {
        const result = await addDocWithSync("appointments", newAppointment);
        createdId = result.id;
        isSynced = result.synced;
      }

      // Sync local state
      const finalAppointment: Appointment = { id: createdId, ...newAppointment };
      const updatedList = [finalAppointment, ...appointments];
      setAppointments(updatedList);
      localStorage.setItem(`aegis_local_appointments_${patientUid}`, JSON.stringify(updatedList));

      // Trigger appointment confirmation notification
      const consultTypeLabel = 
        consultationType === "video" ? "Video Consultation" : 
        consultationType === "in-person" ? "Clinic Visit" : "Text/Audio Consult";

      triggerToast(
        "Consultation Scheduled",
        isSynced
          ? `Confirmed: ${consultTypeLabel} with ${selectedPhysician.name} on ${bookingDate} at ${bookingTimeSlot}.`
          : `Saved Locally (Offline Mode): Consult with ${selectedPhysician.name} scheduled for ${bookingDate} at ${bookingTimeSlot}.`,
        "reminder"
      );

      setBookingSuccess(true);
      setConsultationReason("");
      setBookingDate("");
      setBookingTimeSlot("");
    } catch (err: any) {
      console.error("Firestore booking write error:", err);
      // Fallback save locally if permission/network error
      const createdId = `local-${Date.now()}`;
      const finalAppointment: Appointment = { id: createdId, ...newAppointment };
      const updatedList = [finalAppointment, ...appointments];
      setAppointments(updatedList);
      localStorage.setItem(`aegis_local_appointments_${patientUid}`, JSON.stringify(updatedList));

      triggerToast(
        "Consultation Scheduled",
        `Confirmed (Saved Locally): Consult with ${selectedPhysician.name} on ${bookingDate} at ${bookingTimeSlot}.`,
        "reminder"
      );

      setBookingSuccess(true);
      setConsultationReason("");
      setBookingDate("");
      setBookingTimeSlot("");
    } finally {
      setBookingSubmitting(false);
    }
  };

  // Cancel/Revoke scheduled consultation
  const handleCancelAppointment = async (apptId: string) => {
    if (!window.confirm("Are you sure you want to cancel this clinical consultation?")) return;

    try {
      if (auth.currentUser) {
        await deleteDocWithSync("appointments", apptId);
      }

      const updatedList = appointments.filter(a => a.id !== apptId);
      setAppointments(updatedList);
      const patientUid = user?.uid || "mock-guest";
      localStorage.setItem(`aegis_local_appointments_${patientUid}`, JSON.stringify(updatedList));

      triggerToast(
        "Consultation Cancelled",
        "Your scheduled clinical appointment has been cancelled successfully.",
        "info"
      );
    } catch (err) {
      console.error("Failed to cancel appointment in Cloud DB:", err);
      // Fallback filter out locally
      const updatedList = appointments.filter(a => a.id !== apptId);
      setAppointments(updatedList);
      const patientUid = user?.uid || "mock-guest";
      localStorage.setItem(`aegis_local_appointments_${patientUid}`, JSON.stringify(updatedList));
      
      triggerToast(
        "Consultation Cancelled",
        "Your clinical appointment was removed locally.",
        "info"
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Title & Navigation Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white p-6 rounded-3xl border border-slate-200 shadow-sm">
        <div>
          <div className="flex items-center space-x-2">
            <span className="text-xs font-mono font-bold uppercase tracking-wider text-blue-600">Aegis Care Channel</span>
            <Sparkles className="h-3 w-3 text-blue-500 animate-pulse" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 tracking-tight mt-1">Physician Consultation Channel</h2>
          <p className="text-xs text-slate-500 mt-1">Book virtual video sessions, diagnostic assessments, and custom preventive clinic check-ups.</p>
        </div>

        {/* Tab Buttons */}
        <div className="flex items-center gap-3">
          <div className="flex bg-slate-100 p-1 rounded-xl border border-slate-200">
            <button
              onClick={() => {
                setActiveTab("book");
                setBookingSuccess(false);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "book" 
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Schedule Consult
            </button>
            <button
              onClick={() => {
                setActiveTab("calendar");
                setBookingSuccess(false);
              }}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all cursor-pointer ${
                activeTab === "calendar" 
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              Calendar Scheduler
            </button>
            <button
              onClick={() => setActiveTab("my-bookings")}
              className={`px-4 py-2 text-xs font-semibold rounded-lg relative transition-all cursor-pointer ${
                activeTab === "my-bookings" 
                  ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                  : "text-slate-500 hover:text-slate-900"
              }`}
            >
              My Consultations
              {appointments.length > 0 && (
                <span className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-blue-600 text-[10px] font-mono font-bold text-white ring-2 ring-white">
                  {appointments.length}
                </span>
              )}
            </button>
          </div>

          {onClose && (
            <button
              onClick={onClose}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-50 hover:bg-slate-100 text-slate-500 hover:text-slate-800 transition-all border border-slate-200 cursor-pointer"
              title="Return to Core Dashboard"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Main Section Body */}
      <AnimatePresence mode="wait">
        {activeTab === "book" ? (
          <motion.div
            key="book-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start"
          >
            {/* Left Column - Physician Grid (2/3 width) */}
            <div className="lg:col-span-2 space-y-4">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-4 flex items-center space-x-2">
                  <User className="h-4.5 w-4.5 text-blue-600" />
                  <span>Select clinical health Specialist</span>
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {PHYSICIANS.map((physician) => {
                    const isSelected = selectedPhysician?.id === physician.id;
                    return (
                      <div
                        key={physician.id}
                        onClick={() => {
                          setSelectedPhysician(physician);
                          setBookingSuccess(false);
                        }}
                        className={`group p-4 rounded-2xl border-2 transition-all cursor-pointer flex flex-col justify-between ${
                          isSelected 
                            ? "border-blue-600 bg-blue-50/20 shadow-sm" 
                            : "border-slate-150 hover:border-slate-300 bg-slate-50/50 hover:bg-white"
                        }`}
                      >
                        <div className="space-y-3">
                          {/* Physician Info Card Header */}
                          <div className="flex items-center space-x-3">
                            <img 
                              src={physician.avatar} 
                              alt={physician.name} 
                              className="h-12 w-12 rounded-xl object-cover border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{physician.name}</h4>
                              <p className="text-[10px] font-mono text-blue-600 uppercase font-bold mt-0.5">{physician.specialty}</p>
                            </div>
                          </div>
                          
                          {/* Description */}
                          <p className="text-[11px] text-slate-600 leading-relaxed font-medium">
                            {physician.bio}
                          </p>
                        </div>

                        {/* Availability Footer */}
                        <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center">
                          <span className="text-[10px] font-mono text-slate-400 font-bold uppercase">Days available</span>
                          <span className="text-[10px] font-semibold text-slate-700 bg-slate-200/60 rounded-full px-2.5 py-0.5">
                            {physician.availability.join(", ")}
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Right Column - Booking Form (1/3 width) */}
            <div className="space-y-6">
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                {selectedPhysician ? (
                  <div>
                    <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
                      <div className="flex items-center space-x-2">
                        <Calendar className="h-4.5 w-4.5 text-blue-600" />
                        <span className="text-xs font-bold text-slate-900 uppercase tracking-wider">Appointment Form</span>
                      </div>
                      <button 
                        onClick={() => setSelectedPhysician(null)}
                        className="text-[10px] font-mono text-slate-400 hover:text-slate-800 transition-all font-bold"
                      >
                        Reset Provider
                      </button>
                    </div>

                    {bookingSuccess ? (
                      <motion.div 
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="text-center py-6 space-y-4"
                      >
                        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 text-emerald-600 animate-bounce">
                          <CheckCircle2 className="h-6 w-6" />
                        </div>
                        <div>
                          <h4 className="text-sm font-bold text-slate-900">Consultation Scheduled!</h4>
                          <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                            Your reservation is securely recorded. Check the "My Consultations" tab to manage or join.
                          </p>
                        </div>
                        <div className="flex gap-2">
                          <button
                            onClick={() => setBookingSuccess(false)}
                            className="flex-1 py-2 text-xs font-semibold bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-all cursor-pointer"
                          >
                            Schedule Another
                          </button>
                          <button
                            onClick={() => setActiveTab("my-bookings")}
                            className="flex-1 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl transition-all cursor-pointer"
                          >
                            View Bookings
                          </button>
                        </div>
                      </motion.div>
                    ) : (
                      <form onSubmit={handleScheduleAppointment} className="space-y-4">
                        {/* Selected Doc Summary */}
                        <div className="flex items-center space-x-2.5 bg-slate-50 p-2.5 rounded-xl border border-slate-250/50">
                          <img 
                            src={selectedPhysician.avatar} 
                            alt={selectedPhysician.name} 
                            className="h-8 w-8 rounded-lg object-cover"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <p className="text-[11px] font-bold text-slate-900">{selectedPhysician.name}</p>
                            <p className="text-[9px] font-mono text-slate-400 uppercase font-bold">{selectedPhysician.specialty}</p>
                          </div>
                        </div>

                        {/* Consultation Medium */}
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 font-bold uppercase mb-1.5">Consultation type</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => setConsultationType("video")}
                              className={`flex flex-col items-center py-2 px-1 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer ${
                                consultationType === "video" 
                                  ? "bg-blue-50/50 border-blue-600 text-blue-600" 
                                  : "border-slate-150 bg-slate-50 hover:bg-slate-100 text-slate-500"
                              }`}
                            >
                              <Video className="h-3.5 w-3.5 mb-1" />
                              <span>Video</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConsultationType("in-person")}
                              className={`flex flex-col items-center py-2 px-1 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer ${
                                consultationType === "in-person" 
                                  ? "bg-blue-50/50 border-blue-600 text-blue-600" 
                                  : "border-slate-150 bg-slate-50 hover:bg-slate-100 text-slate-500"
                              }`}
                            >
                              <MapPin className="h-3.5 w-3.5 mb-1" />
                              <span>Clinic</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConsultationType("chat")}
                              className={`flex flex-col items-center py-2 px-1 rounded-xl border text-[10px] font-semibold transition-all cursor-pointer ${
                                consultationType === "chat" 
                                  ? "bg-blue-50/50 border-blue-600 text-blue-600" 
                                  : "border-slate-150 bg-slate-50 hover:bg-slate-100 text-slate-500"
                              }`}
                            >
                              <MessageSquare className="h-3.5 w-3.5 mb-1" />
                              <span>Chat</span>
                            </button>
                          </div>
                        </div>

                        {/* Date Selection */}
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 font-bold uppercase mb-1">Select date</label>
                          <input
                            type="date"
                            min={todayStr}
                            value={bookingDate}
                            onChange={(e) => setBookingDate(e.target.value)}
                            required
                            className="w-full h-10 px-3 text-xs bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl focus:border-blue-600 focus:bg-white outline-none transition-all"
                          />
                        </div>

                        {/* Slot Selector */}
                        <div>
                          <label className="block text-[10px] font-mono text-slate-400 font-bold uppercase mb-1.5">Select time slot</label>
                          <div className="grid grid-cols-2 gap-1.5">
                            {selectedPhysician.timeSlots.map((slot) => (
                              <button
                                key={slot}
                                type="button"
                                onClick={() => setBookingTimeSlot(slot)}
                                className={`py-1.5 rounded-xl border text-[10px] font-mono transition-all cursor-pointer ${
                                  bookingTimeSlot === slot 
                                    ? "bg-blue-600 border-blue-600 text-white font-bold" 
                                    : "border-slate-150 bg-slate-50 hover:bg-slate-100 text-slate-600"
                                }`}
                              >
                                <Clock className="h-3 w-3 inline mr-1" />
                                {slot}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Consultation Reason */}
                        <div>
                          <div className="flex justify-between items-center mb-1">
                            <label className="text-[10px] font-mono text-slate-400 font-bold uppercase">Symptoms / consultations reason</label>
                            <span className="text-[9px] font-mono text-slate-400">
                              {consultationReason.length}/500
                            </span>
                          </div>
                          <textarea
                            value={consultationReason}
                            onChange={(e) => setConsultationReason(e.target.value.slice(0, 500))}
                            placeholder="Provide a brief clinical summary of your medical symptoms, chronic concerns, or medication questions."
                            required
                            rows={3}
                            className="w-full p-3 text-xs bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl focus:border-blue-600 focus:bg-white outline-none resize-none transition-all font-medium leading-relaxed"
                          />
                        </div>

                        {/* Form Submission Button */}
                        <button
                          type="submit"
                          disabled={bookingSubmitting}
                          className="w-full h-11 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs transition-all flex items-center justify-center space-x-1.5 disabled:opacity-50 cursor-pointer shadow-sm shadow-blue-500/10"
                        >
                          {bookingSubmitting ? (
                            <>
                              <Loader2 className="h-4 w-4 animate-spin" />
                              <span>Creating Reservation...</span>
                            </>
                          ) : (
                            <>
                              <CalendarDays className="h-4 w-4" />
                              <span>Confirm Consultation Reservation</span>
                            </>
                          )}
                        </button>
                        
                        {!auth.currentUser && (
                          <p className="text-[9px] font-mono text-slate-400 leading-relaxed text-center">
                            Note: Guest profile active. Bookings persist locally on this device. Create or login an account to sync on cloud databases.
                          </p>
                        )}
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="flex flex-col items-center justify-center text-center py-12 px-4 space-y-4">
                    <div className="h-12 w-12 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400">
                      <FileText className="h-6 w-6" />
                    </div>
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">Book Consultation</h4>
                      <p className="text-[11px] text-slate-500 mt-1 max-w-xs leading-relaxed">
                        Select a certified clinical physician from the left bento list to initialize booking procedures, verify slots, and lock in consultations.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : activeTab === "calendar" ? (
          <motion.div
            key="calendar-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6"
          >
            {/* Calendar Controls Header */}
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-100 pb-5">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setCalendarView("month")}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                      calendarView === "month" 
                        ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Month View
                  </button>
                  <button
                    type="button"
                    onClick={() => setCalendarView("week")}
                    className={`px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider rounded-lg transition-all cursor-pointer ${
                      calendarView === "week" 
                        ? "bg-white text-slate-900 shadow-sm border border-slate-200/50" 
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    Week View
                  </button>
                </div>

                <div className="flex items-center space-x-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentCalendarDate(prev => {
                        const d = new Date(prev);
                        if (calendarView === "month") {
                          d.setMonth(d.getMonth() - 1);
                        } else {
                          d.setDate(d.getDate() - 7);
                        }
                        return d;
                      });
                    }}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setCurrentCalendarDate(new Date())}
                    className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 text-[10px] font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Today
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCurrentCalendarDate(prev => {
                        const d = new Date(prev);
                        if (calendarView === "month") {
                          d.setMonth(d.getMonth() + 1);
                        } else {
                          d.setDate(d.getDate() + 7);
                        }
                        return d;
                      });
                    }}
                    className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border border-slate-200 cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Title displayed */}
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-widest font-mono">
                {calendarView === "month" ? (
                  <>
                    {new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), 1).toLocaleString("default", { month: "long" })}{" "}
                    {currentCalendarDate.getFullYear()}
                  </>
                ) : (
                  <>
                    Week of {new Date(currentCalendarDate.getFullYear(), currentCalendarDate.getMonth(), currentCalendarDate.getDate() - currentCalendarDate.getDay()).toLocaleDateString([], { month: "short", day: "numeric" })}
                  </>
                )}
              </h3>
            </div>

            {/* Render views */}
            {calendarView === "month" ? (
              <div className="space-y-4">
                {/* Month Grid */}
                <div className="grid grid-cols-7 gap-2">
                  {/* Days headers */}
                  {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((dayName) => (
                    <div key={dayName} className="text-center py-2 text-[10px] font-mono font-bold uppercase tracking-widest text-slate-400">
                      {dayName}
                    </div>
                  ))}

                  {/* Grid Cells */}
                  {(() => {
                    const year = currentCalendarDate.getFullYear();
                    const month = currentCalendarDate.getMonth();
                    const daysInMonth = new Date(year, month + 1, 0).getDate();
                    const firstDayIndex = new Date(year, month, 1).getDay();

                    const cells = [];
                    
                    // Prev month padding cells
                    const prevMonthDays = new Date(year, month, 0).getDate();
                    for (let i = firstDayIndex - 1; i >= 0; i--) {
                      const dVal = prevMonthDays - i;
                      const dateStr = `${year}-${String(month).padStart(2, "0")}-${String(dVal).padStart(2, "0")}`;
                      cells.push({ day: dVal, dateStr, isCurrentMonth: false });
                    }

                    // Current month days
                    for (let i = 1; i <= daysInMonth; i++) {
                      const dateStr = `${year}-${String(month + 1).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
                      cells.push({ day: i, dateStr, isCurrentMonth: true });
                    }

                    // Next month padding cells
                    const remaining = 42 - cells.length;
                    for (let i = 1; i <= remaining; i++) {
                      const dateStr = `${year}-${String(month + 2).padStart(2, "0")}-${String(i).padStart(2, "0")}`;
                      cells.push({ day: i, dateStr, isCurrentMonth: false });
                    }

                    return cells.map((cell, idx) => {
                      const isToday = cell.dateStr === todayStr && cell.isCurrentMonth;
                      const cellAppts = appointments.filter((a) => a.date === cell.dateStr);

                      return (
                        <div
                          key={`${cell.dateStr}-${idx}`}
                          onClick={() => {
                            if (cell.isCurrentMonth) {
                              setBookingDate(cell.dateStr);
                              setActiveTab("book");
                              triggerToast(
                                "Date Selected",
                                `Selected date ${cell.dateStr}. Fill the form to schedule a physician consultation.`,
                                "info"
                              );
                            }
                          }}
                          className={`min-h-[90px] p-2 rounded-2xl border transition-all flex flex-col justify-between cursor-pointer ${
                            cell.isCurrentMonth 
                              ? isToday 
                                ? "bg-blue-50/20 border-blue-600 shadow-sm" 
                                : "bg-slate-50/30 hover:bg-white border-slate-200 hover:border-slate-350"
                              : "bg-slate-100/40 border-slate-150/60 text-slate-400 cursor-not-allowed pointer-events-none"
                          }`}
                        >
                          <div className="flex justify-between items-start">
                            <span className={`text-[10px] font-mono font-bold ${
                              isToday ? "text-blue-600 font-extrabold" : "text-slate-650"
                            }`}>
                              {cell.day}
                            </span>
                            {isToday && (
                              <span className="h-1.5 w-1.5 bg-blue-600 rounded-full" />
                            )}
                          </div>

                          {/* Render appointments list inside cell */}
                          <div className="space-y-1.5 mt-2">
                            {cellAppts.slice(0, 2).map((appt) => (
                              <div
                                key={appt.id}
                                className="px-1.5 py-0.5 rounded-md bg-blue-100/60 border border-blue-200 text-[9px] font-bold text-blue-800 truncate flex items-center space-x-1"
                                title={`${appt.physicianName} - ${appt.timeSlot} (${appt.type})`}
                              >
                                <span className="h-1 w-1 bg-blue-600 rounded-full shrink-0" />
                                <span className="truncate">{appt.physicianName.split(" ").pop()}: {appt.timeSlot}</span>
                              </div>
                            ))}
                            {cellAppts.length > 2 && (
                              <p className="text-[8px] font-mono text-slate-400 font-bold uppercase text-right">
                                +{cellAppts.length - 2} more
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    });
                  })()}
                </div>
              </div>
            ) : (
              /* Week View */
              <div className="overflow-x-auto">
                <div className="min-w-[700px] border border-slate-200 rounded-2xl overflow-hidden bg-slate-50/30">
                  {/* Headers */}
                  <div className="grid grid-cols-8 border-b border-slate-200 bg-slate-100/60">
                    <div className="p-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400 border-r border-slate-200 flex items-center justify-center">
                      Time Slot
                    </div>
                    {(() => {
                      const start = new Date(currentCalendarDate);
                      start.setDate(start.getDate() - start.getDay()); // Start of week (Sunday)
                      
                      return Array.from({ length: 7 }).map((_, i) => {
                        const d = new Date(start);
                        d.setDate(d.getDate() + i);
                        const isDayToday = d.toISOString().split("T")[0] === todayStr;
                        return (
                          <div 
                            key={i} 
                            className={`p-3 text-center border-r border-slate-200 last:border-0 ${
                              isDayToday ? "bg-blue-50/30" : ""
                            }`}
                          >
                            <p className="text-[9px] font-mono font-bold uppercase tracking-widest text-slate-400">
                              {d.toLocaleString("default", { weekday: "short" })}
                            </p>
                            <p className={`text-xs font-bold mt-0.5 ${isDayToday ? "text-blue-600" : "text-slate-800"}`}>
                              {d.getDate()}
                            </p>
                          </div>
                        );
                      });
                    })()}
                  </div>

                  {/* Slots Rows */}
                  {(() => {
                    const TIME_SLOTS = ["08:30 AM", "09:00 AM", "10:00 AM", "10:30 AM", "11:00 AM", "11:30 AM", "01:00 PM", "01:30 PM", "02:00 PM", "03:00 PM", "03:30 PM", "04:00 PM", "04:30 PM", "05:00 PM", "06:00 PM"];
                    const start = new Date(currentCalendarDate);
                    start.setDate(start.getDate() - start.getDay());

                    return TIME_SLOTS.map((slot) => (
                      <div key={slot} className="grid grid-cols-8 border-b border-slate-150 last:border-0">
                        {/* Time slot label */}
                        <div className="p-2 text-center text-[10px] font-mono font-bold text-slate-500 border-r border-slate-200 bg-slate-100/20 flex items-center justify-center">
                          {slot}
                        </div>

                        {/* Week days cells */}
                        {Array.from({ length: 7 }).map((_, colIdx) => {
                          const colDate = new Date(start);
                          colDate.setDate(colDate.getDate() + colIdx);
                          const dateStr = colDate.toISOString().split("T")[0];
                          
                          // Find appointment matching both date and time slot
                          const cellAppt = appointments.find((a) => a.date === dateStr && a.timeSlot === slot);

                          return (
                            <div 
                              key={colIdx} 
                              className="p-1.5 border-r border-slate-200 last:border-0 min-h-[50px] relative group flex items-center justify-center"
                            >
                              {cellAppt ? (
                                <div className="w-full h-full p-2 rounded-xl bg-blue-50 border border-blue-200 flex flex-col justify-between text-[9px] hover:shadow-sm transition-all duration-150">
                                  <div className="font-bold text-blue-900 truncate">
                                    {cellAppt.physicianName}
                                  </div>
                                  <div className="text-[8px] text-blue-500 font-mono mt-0.5">
                                    {cellAppt.physicianSpecialty.split(" ").slice(0, 2).join(" ")}
                                  </div>
                                  <div className="text-[7px] font-bold text-blue-700 uppercase tracking-widest mt-1">
                                    {cellAppt.type}
                                  </div>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setBookingDate(dateStr);
                                    setBookingTimeSlot(slot);
                                    setActiveTab("book");
                                    triggerToast(
                                      "Slot Selected",
                                      `Booking initialized for ${dateStr} at ${slot}.`,
                                      "info"
                                    );
                                  }}
                                  className="absolute inset-0 w-full h-full opacity-0 group-hover:opacity-100 bg-blue-50/50 flex items-center justify-center text-[9px] font-bold text-blue-600 transition-all cursor-pointer"
                                >
                                  + Book Slot
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ));
                  })()}
                </div>
              </div>
            )}
          </motion.div>
        ) : (
          <motion.div
            key="my-bookings-tab"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.2 }}
            className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-6"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                <CalendarDays className="h-4.5 w-4.5 text-blue-600" />
                <span>Your scheduled consultations</span>
              </h3>
              <button 
                onClick={fetchAppointments}
                className="text-[10px] font-mono text-blue-600 hover:text-blue-700 transition-all font-bold flex items-center space-x-1 cursor-pointer"
              >
                <TrendingUp className="h-3.5 w-3.5" />
                <span>Synchronize Cloud Database</span>
              </button>
            </div>

            {/* Error messaging */}
            {error && (
              <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2">
                <AlertCircle className="h-4.5 w-4.5 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {/* Bookings state */}
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 space-y-3">
                <Loader2 className="h-7 w-7 text-blue-600 animate-spin" />
                <p className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">Retrieving cloud appointments...</p>
              </div>
            ) : appointments.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-16 px-4 text-center space-y-4">
                <div className="h-14 w-14 rounded-full bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-450">
                  <CalendarDays className="h-7 w-7 text-slate-400" />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-slate-800">No scheduled consultations</h4>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto leading-relaxed">
                    You currently have no active appointments booked with the Aegis team. Use the "Schedule Consult" tab to book medical support.
                  </p>
                </div>
                <button
                  onClick={() => setActiveTab("book")}
                  className="px-4 py-2 text-xs font-semibold bg-blue-600 hover:bg-blue-700 text-white rounded-xl shadow-sm transition-all cursor-pointer"
                >
                  Schedule Initial Consultation
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {appointments.map((appt) => {
                  const physicianObj = PHYSICIANS.find(p => p.id === appt.physicianId);
                  return (
                    <motion.div
                      key={appt.id}
                      initial={{ opacity: 0, scale: 0.95 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="p-4 rounded-2xl border border-slate-200 bg-slate-50/30 flex flex-col justify-between hover:border-slate-300 hover:bg-white transition-all duration-200"
                    >
                      <div className="space-y-4">
                        {/* Header card info */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2.5">
                            <img 
                              src={appt.physicianAvatar || (physicianObj?.avatar || "https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200")} 
                              alt={appt.physicianName} 
                              className="h-10 w-10 rounded-lg object-cover border border-slate-200"
                              referrerPolicy="no-referrer"
                            />
                            <div>
                              <h4 className="text-xs font-bold text-slate-900">{appt.physicianName}</h4>
                              <p className="text-[9px] font-mono text-slate-500">{appt.physicianSpecialty}</p>
                            </div>
                          </div>

                          {/* consultation medium tag */}
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] font-mono font-bold tracking-wider uppercase text-blue-600 bg-blue-50/50 rounded-md px-2 py-0.5 border border-blue-100">
                              {appt.type === "video" ? "Video call" : appt.type === "in-person" ? "Clinic" : "Audio/Chat"}
                            </span>
                          </div>
                        </div>

                        {/* Date and time slot summary banner */}
                        <div className="grid grid-cols-2 gap-2 bg-white/70 p-2.5 rounded-xl border border-slate-200/50">
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                            <div>
                              <p className="text-[8px] font-mono text-slate-400 uppercase font-bold">Date</p>
                              <p className="text-[11px] font-bold text-slate-800">{appt.date}</p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <Clock className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                            <div>
                              <p className="text-[8px] font-mono text-slate-400 uppercase font-bold">Time Slot</p>
                              <p className="text-[11px] font-mono font-bold text-slate-800">{appt.timeSlot}</p>
                            </div>
                          </div>
                        </div>

                        {/* Symptoms reason */}
                        <div className="bg-white/40 p-3 rounded-xl border border-slate-150">
                          <span className="text-[8px] font-mono text-slate-400 uppercase font-bold block mb-1">Stated Reason</span>
                          <p className="text-xs text-slate-700 leading-relaxed font-medium">
                            {appt.reason}
                          </p>
                        </div>
                      </div>

                      {/* Cancel/Manage Actions */}
                      <div className="mt-4 pt-3 border-t border-slate-200/50 flex justify-between items-center gap-3">
                        <span className="text-[10px] font-mono text-emerald-600 font-bold flex items-center gap-1">
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                          <span className="uppercase tracking-wider font-bold">Confirmed</span>
                        </span>

                        <button
                          onClick={() => handleCancelAppointment(appt.id)}
                          className="flex h-8 items-center space-x-1.5 rounded-lg px-3 bg-rose-50/50 hover:bg-rose-50 text-rose-600 hover:text-rose-700 hover:border-rose-200 border border-transparent text-[10px] font-bold transition-all cursor-pointer"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Cancel Consult</span>
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
