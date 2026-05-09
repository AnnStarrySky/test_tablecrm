"use client"

import { useEffect, useRef, useState } from "react"
import { api } from "@/lib/api"
import { tokenStorage } from "@/lib/token"

export default function Home() {
  const [token, setToken] = useState("")
  const [status, setStatus] = useState("")
  const [connected, setConnected] = useState(false)

  const [phone, setPhone] = useState("")
  const [clients, setClients] = useState<any[]>([])
  const [selectedClient, setSelectedClient] = useState<any>(null)

  const [organizations, setOrganizations] = useState<any[]>([])
  const [warehouses, setWarehouses] = useState<any[]>([])
  const [payboxes, setPayboxes] = useState<any[]>([])
  const [priceTypes, setPriceTypes] = useState<any[]>([])

  const [organizationId, setOrganizationId] = useState("")
  const [warehouseId, setWarehouseId] = useState("")
  const [payboxId, setPayboxId] = useState("")
  const [priceTypeId, setPriceTypeId] = useState("")

  const [productSearch, setProductSearch] = useState("")
  const [productList, setProductList] = useState<any[]>([])
  const [cart, setCart] = useState<any[]>([])

  const clientRef = useRef<HTMLDivElement>(null)
  const productRef = useRef<HTMLDivElement>(null)

  const total = cart.reduce((s, i) => s + Number(i.price) * Number(i.qty), 0)

  const connect = async () => {
    try {
      tokenStorage.set(token)

      const res = await api.get("/organizations/", {
        params: { token, limit: 100, offset: 0 },
      })

      setOrganizations(res.data.result || [])
      setConnected(true)
      setStatus("Токен валиден")
    } catch {
      setStatus("Неверный токен")
      tokenStorage.remove()
      setConnected(false)
    }
  }

  useEffect(() => {
    if (!connected) return

    const load = async () => {
      const token = tokenStorage.get()

      const [o, w, p, t] = await Promise.all([
        api.get("/organizations/", { params: { token } }),
        api.get("/warehouses/", { params: { token } }),
        api.get("/payboxes/", { params: { token } }),
        api.get("/price_types/", { params: { token } }),
      ])

      setOrganizations(o.data.result || [])
      setWarehouses(w.data.result || [])
      setPayboxes(p.data.result || [])
      setPriceTypes(t.data.result || [])
    }

    load()
  }, [connected])

  useEffect(() => {
    if (!connected) return
    if (phone.length < 3) {
      setClients([])
      return
    }

    const t = setTimeout(() => searchClients(), 300)
    return () => clearTimeout(t)
  }, [phone])

  const searchClients = async () => {
    const token = tokenStorage.get()

    const res = await api.get("/contragents/", {
      params: { token, phone, limit: 10 },
    })

    setClients(res.data.result || [])
  }

  useEffect(() => {
    if (!connected) return
    if (productSearch.length < 2) {
      setProductList([])
      return
    }

    const t = setTimeout(() => searchProducts(), 300)
    return () => clearTimeout(t)
  }, [productSearch])

  const searchProducts = async () => {
    const token = tokenStorage.get()

    const res = await api.get("/nomenclature/", {
      params: { token, search: productSearch, limit: 10 },
    })

    setProductList(res.data.result || [])
  }

  const addToCart = (p: any) => {
    const exists = cart.find((c) => c.id === p.id)

    if (exists) {
      setCart(
        cart.map((c) =>
          c.id === p.id ? { ...c, qty: c.qty + 1 } : c
        )
      )
    } else {
      setCart([
        ...cart,
        {
          id: p.id,
          name: p.name || p.full_name,
          price: Number(p.price || 100),
          qty: 1,
          discount: 0,
        },
      ])
    }

    setProductList([])
    setProductSearch("")
  }

  const submitSale = async (type: "create" | "create_and_post") => {
    const token = tokenStorage.get()

    const payload = [
      {
        priority: 0,
        dated: Math.floor(Date.now() / 1000),
        operation: "Заказ",
        tax_included: true,
        tax_active: true,

        goods: cart.map((i) => ({
          price_type: Number(priceTypeId || 0),
          price: Number(i.price),
          quantity: Number(i.qty),
          unit: 116,
          unit_name: "шт",
          tax: 0,
          discount: Number(i.discount || 0),
          sum_discounted:
            Number(i.price) * Number(i.qty) - Number(i.discount || 0),
          status: "",
          nomenclature: String(i.id),
          nomenclature_name: i.name,
        })),

        settings: {},

        loyality_card_id: selectedClient?.loyalty_card_id || null,

        warehouse: Number(warehouseId),
        contragent: Number(selectedClient?.id),
        paybox: Number(payboxId),
        organization: Number(organizationId),

        status: false,
        paid_rubles: Number(total),
        paid_lt: 0,
      },
    ]

    await api.post("/docs_sales/", payload, {
      params: {
        token,
        generate_out: type === "create_and_post",
      },
    })
  }

  useEffect(() => {
    const handleClick = (e: any) => {
      if (!clientRef.current?.contains(e.target)) {
        setClients([])
      }
      if (!productRef.current?.contains(e.target)) {
        setProductList([])
      }
    }

    document.addEventListener("mousedown", handleClick)
    return () => document.removeEventListener("mousedown", handleClick)
  }, [])

  return (
    <main className="mx-auto max-w-md min-h-screen p-4 space-y-4">

      <h1 className="text-xl font-bold">Оформление заказа</h1>

      <div className="border p-3 rounded space-y-2">
        <input
          className="w-full border p-2 rounded"
          placeholder="Токен кассы"
          value={token}
          onChange={(e) => setToken(e.target.value)}
        />

        <button
          className="w-full bg-black text-white p-2 rounded"
          onClick={connect}
        >
          Подключиться
        </button>

        {status && <div className="text-sm">{status}</div>}
      </div>

      <div className="border p-3 rounded space-y-2" ref={clientRef}>
        <input
          className="w-full border p-2 rounded"
          placeholder="Телефон клиента"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
        />

        {clients.length > 0 && (
          <div className="border rounded bg-white">
            {clients.map((c) => (
              <div
                key={c.id}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => {
                  setSelectedClient(c)
                  setPhone(c.phone || "")
                  setClients([])
                }}
              >
                <div>{c.name || c.full_name}</div>
                <div className="text-sm">{c.phone}</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border p-3 rounded space-y-2">
        <select
          className="w-full border p-2 rounded"
          value={organizationId}
          onChange={(e) => setOrganizationId(e.target.value)}
        >
          <option value="">Организация</option>
          {organizations.map((o) => (
            <option key={o.id} value={o.id}>
              {o.full_name}
            </option>
          ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={warehouseId}
          onChange={(e) => setWarehouseId(e.target.value)}
        >
          <option value="">Склад</option>
          {warehouses.map((w) => (
            <option key={w.id} value={w.id}>
              {w.name || w.full_name}
            </option>
          ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={payboxId}
          onChange={(e) => setPayboxId(e.target.value)}
        >
          <option value="">Счёт</option>
          {payboxes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name || p.full_name}
            </option>
          ))}
        </select>

        <select
          className="w-full border p-2 rounded"
          value={priceTypeId}
          onChange={(e) => setPriceTypeId(e.target.value)}
        >
          <option value="">Тип цены</option>
          {priceTypes.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name || p.full_name}
            </option>
          ))}
        </select>
      </div>

      <div className="border p-3 rounded space-y-2" ref={productRef}>
        <input
          className="w-full border p-2 rounded"
          placeholder="Поиск товаров"
          value={productSearch}
          onChange={(e) => setProductSearch(e.target.value)}
        />

        {productList.length > 0 && (
          <div className="border rounded bg-white">
            {productList.map((p) => (
              <div
                key={p.id}
                className="p-2 hover:bg-gray-100 cursor-pointer"
                onClick={() => addToCart(p)}
              >
                <div>{p.name || p.full_name}</div>
                <div>{p.price} ₽</div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="border p-3 rounded">
        <h3 className="font-bold">Корзина</h3>

        {cart.map((c, i) => (
          <div key={i}>
            {c.name} × {c.qty} = {c.price * c.qty} ₽
          </div>
        ))}

        <div className="font-bold mt-2">Итого: {total} ₽</div>
      </div>

      <button
        className="w-full bg-black text-white p-2 rounded"
        onClick={() => submitSale("create")}
      >
        Создать продажу
      </button>

      <button
        className="w-full border p-2 rounded"
        onClick={() => submitSale("create_and_post")}
      >
        Создать и провести
      </button>
    </main>
  )
}