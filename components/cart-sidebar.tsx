"use client";

import { useState, useEffect, useRef } from "react";
import { useCartStore } from "@/store/cart-store";
import {
  X,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Copy,
  CheckCircle2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { createOrder } from "@/app/actions";
import Image from "next/image";
import { toast } from "sonner";
import { formatPhone, normalizePhone, isValidPhone } from "@/utils/phone";

const CUSTOMER_STORAGE_KEY = "isa-sushi-customer";

interface SavedCustomerData {
  name: string;
  phone: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    complement: string;
  };
}

interface CartSidebarProps {
  isStoreOpen: boolean;
}

export function CartSidebar({ isStoreOpen }: CartSidebarProps) {
  const {
    cart,
    isCartOpen,
    toggleCart,

    updateQuantity,
    updateObservation,
    total,
    clearCart,
  } = useCartStore();

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [changeFor, setChangeFor] = useState("");
  const [showErrors, setShowErrors] = useState(false);
  const [hasSavedData, setHasSavedData] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Estados do Formulário
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState({
    street: "",
    number: "",
    neighborhood: "",
    complement: "",
  });
  const [paymentMethod, setPaymentMethod] = useState("PIX");

  // Refs para focar o primeiro campo com erro no Passo 2
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const streetInputRef = useRef<HTMLInputElement>(null);
  const numberInputRef = useRef<HTMLInputElement>(null);
  const neighborhoodInputRef = useRef<HTMLInputElement>(null);

  // Carrega dados salvos do cliente no navegador (localStorage)
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
      if (raw) {
        const saved: Partial<SavedCustomerData> = JSON.parse(raw);
        const restoredName = saved.name || "";
        const restoredPhone = saved.phone ? formatPhone(saved.phone) : "";
        const restoredAddress = {
          street: saved.address?.street || "",
          number: saved.address?.number || "",
          neighborhood: saved.address?.neighborhood || "",
          complement: saved.address?.complement || "",
        };

        if (
          restoredName ||
          restoredPhone ||
          restoredAddress.street ||
          restoredAddress.neighborhood
        ) {
          setName(restoredName);
          setPhone(restoredPhone);
          setAddress(restoredAddress);
          setHasSavedData(true);
        }
      }
    } catch {
      // Ignora erro de parse caso localStorage esteja indisponível/corrompido
    } finally {
      setHydrated(true);
    }
  }, []);

  // Persiste os dados do cliente automaticamente conforme preenche
  useEffect(() => {
    if (!hydrated) return;
    try {
      const payload: SavedCustomerData = {
        name,
        phone: normalizePhone(phone),
        address,
      };
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignora erro de quota/privacidade do navegador
    }
  }, [hydrated, name, phone, address]);

  // Trava a rolagem da página de trás
  useEffect(() => {
    if (isCartOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isCartOpen]);

  if (!isCartOpen) return null;

  const DELIVERY_FEE = 3;
  const finalTotal = total() + DELIVERY_FEE;

  const step2Errors = {
    name: !name.trim() ? "Informe seu nome completo" : "",
    phone: !phone.trim()
      ? "Informe seu WhatsApp com DDD"
      : !isValidPhone(phone)
        ? "Digite um WhatsApp válido com DDD (ex: (22) 99999-9999)"
        : "",
    street: !address.street.trim() ? "Informe o nome da rua" : "",
    number: !address.number.trim() ? "Informe o nº" : "",
    neighborhood: !address.neighborhood.trim() ? "Informe o bairro" : "",
  };

  const missingStep2Labels = [
    step2Errors.name && "Nome",
    step2Errors.phone && "WhatsApp válido",
    step2Errors.street && "Rua",
    step2Errors.number && "Número",
    step2Errors.neighborhood && "Bairro",
  ].filter(Boolean) as string[];

  const isChangeInvalid =
    paymentMethod === "Dinheiro" &&
    changeFor.trim() !== "" &&
    Number(changeFor) < finalTotal;

  const handleClearSavedData = () => {
    setName("");
    setPhone("");
    setAddress({ street: "", number: "", neighborhood: "", complement: "" });
    setHasSavedData(false);
    setShowErrors(false);
    try {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    } catch {
      // noop
    }
    toast.info("Dados limpos. Você pode preencher um novo endereço.");
  };

  const handleNextStep = () => {
    if (step === 1) {
      setStep(2);
      return;
    }

    if (step === 2) {
      if (missingStep2Labels.length > 0) {
        setShowErrors(true);
        if (step2Errors.name) nameInputRef.current?.focus();
        else if (step2Errors.phone) phoneInputRef.current?.focus();
        else if (step2Errors.street) streetInputRef.current?.focus();
        else if (step2Errors.number) numberInputRef.current?.focus();
        else if (step2Errors.neighborhood) neighborhoodInputRef.current?.focus();
        return;
      }
      setShowErrors(false);
      setStep(3);
    }
  };

  const formattedTotal = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(finalTotal);

  const formattedDeliveryFee = new Intl.NumberFormat("pt-BR", {
    style: "currency",
    currency: "BRL",
  }).format(DELIVERY_FEE);

  const handleFinishOrder = async () => {
    if (isChangeInvalid) {
      toast.error("O valor para troco precisa ser maior ou igual ao total do pedido.");
      return;
    }

    setLoading(true);

    try {
      const normalizedPhone = normalizePhone(phone);
      const formattedPhone = formatPhone(phone);
      const fullAddress = `${address.street.trim()}, ${address.number.trim()} - ${address.neighborhood.trim()}${address.complement.trim() ? ` (${address.complement.trim()})` : ""} - Natividade - RJ`;

      const result = await createOrder({
        customerName: name.trim(),
        customerPhone: normalizedPhone,
        address: fullAddress,
        paymentMethod,
        changeFor: paymentMethod === "Dinheiro" ? changeFor.trim() : "",
        cart,
        total: finalTotal,
      });

      const storePhone = "5522981573795";
      const shortId = result.orderId.slice(-4).toUpperCase();
      const siteUrl = window.location.origin;
      const trackingLink = `${siteUrl}/pedido/${result.orderId}`;
      const itemsList = cart.map((item) => {
        const itemTotal = new Intl.NumberFormat("pt-BR", {
          style: "currency",
          currency: "BRL",
        }).format(item.price * item.quantity);

        let text = `${item.quantity}x ${item.name} (${itemTotal})`;
        if (item.observation) {
          text += `\n   ┗ Obs: _${item.observation}_`;
        }
        return text;
      }).join("\n");

      const message = `*NOVO PEDIDO REALIZADO* 🍣
ID: #${shortId}

${itemsList}

*Taxa de entrega: ${formattedDeliveryFee}*
*Total: ${formattedTotal}*
--------------------------------
*DADOS DO CLIENTE:*
👤 ${name.trim()}
📱 ${formattedPhone}
📍 ${fullAddress}
💰 Pagamento: ${paymentMethod}${changeFor.trim() ? ` (Troco p/ R$ ${changeFor.trim()})` : ""}
--------------------------------

*Link para acompanhar o seu pedido:*
${trackingLink}`;

      const whatsappUrl = `https://wa.me/${storePhone}?text=${encodeURIComponent(message)}`;

      // SOLUÇÃO PARA IPHONE: Redirecionamento na mesma aba evita bloqueio de pop-up
      window.location.href = whatsappUrl;

      setHasSavedData(true);
      clearCart();
      toggleCart();
      setStep(1);
    } catch (error) {
      console.error(error);
      toast.error("Erro ao processar pedido. Confira seus dados e tente novamente.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[999] flex justify-end">
      <div
        className="absolute inset-0 bg-black/60 backdrop-blur-sm"
        onClick={toggleCart}
      />

      <div className="relative w-full h-[100dvh] md:w-[450px] bg-white flex flex-col shadow-2xl animate-in slide-in-from-right duration-300 overflow-hidden">
        {/* HEADER */}
        <div className="flex-none bg-white text-gray-800 border-b border-gray-100 z-10">
          <div className="flex justify-between items-center p-5">
            <h2 className="font-black text-2xl uppercase italic tracking-tighter text-sushi-red">
              {step === 1 ? "Sua Sacola" : step === 2 ? "Entrega" : "Pagamento"}
            </h2>
            <button
              onClick={toggleCart}
              className="text-gray-400 hover:bg-gray-100 p-2 rounded-full transition-colors"
            >
              <X size={28} strokeWidth={3} />
            </button>
          </div>

          <div className="flex px-5 pb-4 gap-2">
            <div
              className={`h-1.5 flex-1 rounded-full ${step >= 1 ? "bg-sushi-red" : "bg-gray-100"}`}
            />
            <div
              className={`h-1.5 flex-1 rounded-full ${step >= 2 ? "bg-sushi-red" : "bg-gray-100"}`}
            />
            <div
              className={`h-1.5 flex-1 rounded-full ${step >= 3 ? "bg-sushi-red" : "bg-gray-100"}`}
            />
          </div>
        </div>

        {/* CONTEÚDO ROLÁVEL */}
        <div className="flex-1 overflow-y-auto bg-white p-5 custom-scrollbar">
          {/* PASSO 1: LISTA */}
          {step === 1 && (
            <div className="space-y-4">
              {cart.map((item) => (
                <div key={item.id} className="space-y-2 pb-4 border-b border-gray-100 last:border-0">
                  <div className="flex gap-4 items-center bg-gray-50/50 p-3 rounded-2xl border border-gray-100">
                    <div className="h-20 w-20 flex-shrink-0 rounded-xl relative overflow-hidden border border-gray-200">
                      {item.imageUrl ? (
                        <Image
                          src={item.imageUrl}
                          alt={item.name}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full bg-gray-100 text-gray-300">
                          <ShoppingBag />
                        </div>
                      )}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-black text-gray-800 text-base leading-tight line-clamp-2 uppercase">
                        {item.name}
                      </h4>
                      <p className="text-gray-400 text-xs mt-0.5 font-medium">
                        {item.description}
                      </p>
                      <p className="font-black text-sushi-red text-lg mt-1">
                        {new Intl.NumberFormat("pt-BR", {
                          style: "currency",
                          currency: "BRL",
                        }).format(item.price)}
                      </p>
                    </div>
                    <div className="flex flex-col items-center gap-2">
                      <button
                        onClick={() => updateQuantity(item.id, "increase")}
                        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-full font-black text-green-600 shadow-sm"
                      >
                        +
                      </button>
                      <span className="font-black text-sm">{item.quantity}</span>
                      <button
                        onClick={() => updateQuantity(item.id, "decrease")}
                        className="w-8 h-8 flex items-center justify-center bg-white border border-gray-200 rounded-full font-black text-red-600 shadow-sm"
                      >
                        -
                      </button>
                    </div>
                  </div>
                  {/* Campo de Observação */}
                  <div className="mt-2 mb-2">
                    <textarea
                      placeholder="Alguma observação? (ex: sem cebola, ponto da carne...)"
                      value={item.observation || ""}
                      onChange={(e) => updateObservation(item.id, e.target.value)}
                      className="w-full p-3 rounded-xl border border-gray-100 bg-white text-sm font-medium outline-none focus:border-sushi-red transition-colors resize-none h-16"
                    />
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* PASSO 2: ENDEREÇO (RUA MAIOR QUE BAIRRO) */}
          {step === 2 && (
            <div className="space-y-6 animate-in fade-in">
              {hasSavedData && (
                <div className="flex items-center justify-between gap-2 bg-green-50 border border-green-200 px-4 py-3 rounded-xl">
                  <span className="text-xs font-bold text-green-800">
                    Dados salvos do seu último pedido
                  </span>
                  <button
                    type="button"
                    onClick={handleClearSavedData}
                    className="flex items-center gap-1 text-[11px] font-black uppercase text-green-700 hover:text-sushi-red transition-colors shrink-0"
                  >
                    <RotateCcw size={13} /> Limpar
                  </button>
                </div>
              )}

              <div className="space-y-4">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">
                  Seus Dados
                </label>
                <div>
                  <input
                    ref={nameInputRef}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    className={`w-full border-2 p-4 rounded-xl font-black text-lg outline-none transition-colors ${
                      showErrors && step2Errors.name
                        ? "border-red-400 bg-red-50/40 focus:border-red-500"
                        : "border-gray-100 focus:border-sushi-red"
                    }`}
                    placeholder="NOME COMPLETO"
                  />
                  {showErrors && step2Errors.name && (
                    <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {step2Errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <input
                    ref={phoneInputRef}
                    type="tel"
                    inputMode="tel"
                    autoComplete="tel"
                    maxLength={15}
                    value={phone}
                    onChange={(e) => setPhone(formatPhone(e.target.value))}
                    className={`w-full border-2 p-4 rounded-xl font-black text-lg outline-none transition-colors ${
                      showErrors && step2Errors.phone
                        ? "border-red-400 bg-red-50/40 focus:border-red-500"
                        : "border-gray-100 focus:border-sushi-red"
                    }`}
                    placeholder="WHATSAPP (22) 99999-9999"
                  />
                  {showErrors && step2Errors.phone && (
                    <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {step2Errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-4 border-t pt-6">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] ml-1">
                  Onde Entregar
                </label>
                <div className="grid grid-cols-6 gap-3">
                  <div className="col-span-4">
                    <input
                      ref={streetInputRef}
                      value={address.street}
                      onChange={(e) => setAddress({ ...address, street: e.target.value })}
                      autoComplete="street-address"
                      className={`w-full border-2 p-4 rounded-xl font-black text-lg outline-none transition-colors ${
                        showErrors && step2Errors.street
                          ? "border-red-400 bg-red-50/40 focus:border-red-500"
                          : "border-gray-100 focus:border-sushi-red"
                      }`}
                      placeholder="RUA"
                    />
                    {showErrors && step2Errors.street && (
                      <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 flex items-center gap-1">
                        <AlertCircle size={14} /> {step2Errors.street}
                      </p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <input
                      ref={numberInputRef}
                      value={address.number}
                      onChange={(e) => setAddress({ ...address, number: e.target.value })}
                      className={`w-full border-2 p-4 rounded-xl font-black text-lg outline-none text-center transition-colors ${
                        showErrors && step2Errors.number
                          ? "border-red-400 bg-red-50/40 focus:border-red-500"
                          : "border-gray-100 focus:border-sushi-red"
                      }`}
                      placeholder="Nº"
                    />
                    {showErrors && step2Errors.number && (
                      <p className="text-red-500 text-xs font-bold mt-1.5 text-center">
                        {step2Errors.number}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <input
                    ref={neighborhoodInputRef}
                    value={address.neighborhood}
                    onChange={(e) =>
                      setAddress({ ...address, neighborhood: e.target.value })
                    }
                    className={`w-full border-2 p-4 rounded-xl font-black text-lg outline-none transition-colors ${
                      showErrors && step2Errors.neighborhood
                        ? "border-red-400 bg-red-50/40 focus:border-red-500"
                        : "border-gray-100 focus:border-sushi-red"
                    }`}
                    placeholder="BAIRRO"
                  />
                  {showErrors && step2Errors.neighborhood && (
                    <p className="text-red-500 text-xs font-bold mt-1.5 ml-1 flex items-center gap-1">
                      <AlertCircle size={14} /> {step2Errors.neighborhood}
                    </p>
                  )}
                </div>

                <input
                  value={address.complement}
                  onChange={(e) => setAddress({ ...address, complement: e.target.value })}
                  className="w-full border-2 border-gray-100 p-4 rounded-xl font-black text-lg outline-none focus:border-sushi-red"
                  placeholder="COMPLEMENTO (OPCIONAL)"
                />

                <div className="space-y-2">
                  <div className="relative">
                    <input
                      value="NATIVIDADE - RJ"
                      readOnly
                      className="w-full border-2 border-gray-100 p-4 rounded-xl font-black text-lg bg-gray-50 text-gray-400 cursor-not-allowed outline-none"
                      placeholder="CIDADE"
                    />
                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-sushi-red uppercase tracking-widest">
                      FIXO
                    </span>
                  </div>
                  <p className="flex items-center gap-2 text-[10px] font-black text-sushi-red uppercase tracking-wider ml-1 animate-pulse">
                    <span className="text-sm">📍</span> Entrega apenas em Natividade
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* PASSO 3: PAGAMENTO (PIX COM QR CODE) */}
          {step === 3 && (
            <div className="space-y-6 animate-in fade-in">
              <div className="grid grid-cols-1 gap-3">
                {["PIX", "Dinheiro", "Cartão"].map((method) => (
                  <button
                    key={method}
                    onClick={() => setPaymentMethod(method)}
                    className={`p-5 border-2 rounded-2xl flex items-center justify-between transition-all ${paymentMethod === method ? "border-sushi-red bg-red-50 text-sushi-red font-black" : "border-gray-100 text-gray-400 font-bold"}`}
                  >
                    <span className="uppercase tracking-widest">{method}</span>
                    {paymentMethod === method && <CheckCircle2 size={20} />}
                  </button>
                ))}
              </div>

              {paymentMethod === "PIX" && (
                <div className="bg-gray-50 p-8 rounded-[32px] border-2 border-dashed border-gray-200 text-center animate-in zoom-in-95 duration-300">
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em] mb-4">
                    Copie a chave Pix abaixo:
                  </p>

                  <div className="bg-white border-2 border-gray-200 p-5 rounded-2xl flex flex-col gap-4 shadow-sm">
                    <span className="text-lg font-black text-gray-800 break-all leading-tight">
                      22998184401
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText("22998184401");
                        toast.success("Chave Pix copiada!");
                      }}
                      className="w-full bg-gray-900 text-white p-4 rounded-xl flex items-center justify-center gap-3 hover:bg-black transition-all active:scale-95 shadow-lg"
                    >
                      <span className="font-black text-xs uppercase tracking-widest">
                        Copiar Chave
                      </span>
                      <Copy size={20} strokeWidth={3} />
                    </button>
                  </div>

                  <p className="text-[10px] text-red-500 font-black mt-6 uppercase tracking-tighter italic leading-relaxed">
                    ⚠️ O seu pedido só será iniciado após
                    <br />o envio do comprovante no WhatsApp
                  </p>
                </div>
              )}

              {paymentMethod === "Dinheiro" && (
                <div className="bg-yellow-50 p-5 rounded-2xl border border-yellow-100">
                  <label className="text-[10px] font-black text-yellow-800 uppercase block mb-2 tracking-widest">
                    Troco para quanto? (Opcional)
                  </label>
                  <input
                    type="number"
                    inputMode="decimal"
                    value={changeFor}
                    onChange={(e) => setChangeFor(e.target.value)}
                    className="w-full p-4 border-2 border-yellow-200 rounded-xl font-black text-lg outline-none focus:border-yellow-500"
                    placeholder="Deixe vazio se não precisar"
                  />
                  {isChangeInvalid && (
                    <p className="text-red-500 text-xs font-black mt-2 flex items-center gap-1">
                      <AlertCircle size={14} /> Valor menor que o total ({formattedTotal})
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="flex-none p-6 bg-white border-t border-gray-100 shadow-[0_-10px_25px_rgba(0,0,0,0.05)] pb-[calc(20px+env(safe-area-inset-bottom))]">
          <div className="flex justify-between items-end mb-2 px-1">
            <span className="text-gray-400 text-xs font-black uppercase tracking-[0.2em]">
              Subtotal
            </span>
            <span className="text-lg font-black text-gray-500 tracking-tighter">
              {new Intl.NumberFormat("pt-BR", {
                style: "currency",
                currency: "BRL",
              }).format(total())}
            </span>
          </div>
          <div className="flex justify-between items-end mb-4 px-1 border-b border-gray-100 pb-4">
            <span className="text-gray-400 text-xs font-black uppercase tracking-[0.2em]">
              Taxa de Entrega
            </span>
            <span className="text-lg font-black text-gray-500 tracking-tighter">
              {formattedDeliveryFee}
            </span>
          </div>
          <div className="flex justify-between items-end mb-6 px-1">
            <span className="text-gray-400 text-xs font-black uppercase tracking-[0.2em]">
              Total do Pedido
            </span>
            <span className="text-3xl font-black text-gray-900 tracking-tighter">
              {formattedTotal}
            </span>
          </div>

          {step === 2 && showErrors && missingStep2Labels.length > 0 && (
            <div className="mb-4 px-3.5 py-2.5 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex items-start gap-2">
              <AlertCircle size={16} className="shrink-0 mt-0.5" />
              <span>
                Falta preencher: <strong>{missingStep2Labels.join(", ")}</strong>.
              </span>
            </div>
          )}

          <div className="flex gap-3">
            {step > 1 && (
              <button
                onClick={() => {
                  setShowErrors(false);
                  setStep(step - 1);
                }}
                className="px-5 rounded-2xl border-2 border-gray-100 text-gray-400 hover:bg-gray-50"
              >
                <ChevronLeft size={28} strokeWidth={3} />
              </button>
            )}

            <button
              disabled={
                loading ||
                !isStoreOpen ||
                cart.length === 0 ||
                (step === 3 && isChangeInvalid)
              }
              onClick={step < 3 ? handleNextStep : handleFinishOrder}
              className={`flex-1 h-16 rounded-2xl font-black text-sm uppercase tracking-[0.2em] flex items-center justify-center gap-2 shadow-xl transition-all active:scale-95 ${!isStoreOpen ? "bg-gray-400 text-gray-200 cursor-not-allowed" :
                step === 3 ? "bg-green-600 text-white" : "bg-sushi-red text-white"
                } disabled:opacity-50`}
            >
              {loading ? (
                <Loader2 className="animate-spin" />
              ) : (
                <>
                  {!isStoreOpen ? "LOJA FECHADA" : (
                    <>
                      {step === 1 && "Continuar"}
                      {step === 2 && "Pagamento"}
                      {step === 3 && "Finalizar no Zap"}
                      {step < 3 && <ChevronRight size={20} strokeWidth={3} />}
                    </>
                  )}
                </>
              )}
            </button>
          </div>
        </div>
      </div >
    </div >
  );
}
