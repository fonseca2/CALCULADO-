/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Calculator, 
  DollarSign, 
  Package, 
  Truck, 
  Percent, 
  TrendingUp, 
  RefreshCcw,
  Info,
  ChevronRight,
  Plus,
  Minus,
  Coins,
  Download,
  FileSpreadsheet,
  Printer,
  RotateCcw
} from 'lucide-react';

type MarginType = 0.3 | 0.5 | 1 | 2 | 'custom';

export default function App() {
  // Input States
  const [productPrice, setProductPrice] = useState<number>(10);
  const [quantity, setQuantity] = useState<number>(1);
  const [shippingCost, setShippingCost] = useState<number>(5);
  const [taxValue, setTaxValue] = useState<number>(10);
  const [isTaxPercentage, setIsTaxPercentage] = useState<boolean>(true);
  const [exchangeRate, setExchangeRate] = useState<number>(850); // Example Kwanza rate
  
  // Margin States
  const [selectedMargin, setSelectedMargin] = useState<MarginType>(0.5);
  const [customMargin, setCustomMargin] = useState<number>(30);

  // Manual Price State
  const [manualPriceKz, setManualPriceKz] = useState<number | null>(null);

  // Calculations
  const calculations = useMemo(() => {
    const totalProductCostUSD = productPrice * quantity;
    const totalShippingUSD = shippingCost;
    
    let totalTaxUSD = 0;
    if (isTaxPercentage) {
      totalTaxUSD = (totalProductCostUSD + totalShippingUSD) * (taxValue / 100);
    } else {
      totalTaxUSD = taxValue;
    }

    const totalCostUSD = totalProductCostUSD + totalShippingUSD + totalTaxUSD;
    const totalCostKz = totalCostUSD * exchangeRate;
    const costPerUnitKz = totalCostKz / quantity;

    const marginMultiplier = selectedMargin === 'custom' ? (customMargin / 100) : selectedMargin;
    const suggestedPriceKz = costPerUnitKz * (1 + marginMultiplier);
    
    // Use manual price if set, otherwise suggested
    const finalPriceKz = manualPriceKz !== null ? manualPriceKz : suggestedPriceKz;
    
    const totalRevenueKz = finalPriceKz * quantity;
    const estimatedProfitKz = totalRevenueKz - totalCostKz;

    return {
      totalCostUSD,
      totalCostKz,
      costPerUnitKz,
      suggestedPriceKz,
      finalPriceKz,
      estimatedProfitKz,
      totalRevenueKz,
      marginPercentage: marginMultiplier * 100
    };
  }, [productPrice, quantity, shippingCost, taxValue, isTaxPercentage, exchangeRate, selectedMargin, customMargin, manualPriceKz]);

  const formatKz = (value: number) => {
    return new Intl.NumberFormat('pt-AO', {
      style: 'currency',
      currency: 'AOA',
      minimumFractionDigits: 2
    }).format(value);
  };

  const formatUSD = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(value);
  };

  const exportCSV = () => {
    const data = [
      ['Descricao', 'Valor'],
      ['Preco Unitario (USD)', productPrice],
      ['Quantidade', quantity],
      ['Custo Frete (USD)', shippingCost],
      ['Taxas', isTaxPercentage ? `${taxValue}%` : `$${taxValue}`],
      ['Cambio (USD/Kz)', exchangeRate],
      ['Custo Total (USD)', calculations.totalCostUSD.toFixed(2)],
      ['Custo Total (Kz)', calculations.totalCostKz.toFixed(2)],
      ['Custo por Unidade (Kz)', calculations.costPerUnitKz.toFixed(2)],
      ['Preco de Venda (Kz)', calculations.finalPriceKz.toFixed(2)],
      ['Lucro Total (Kz)', calculations.estimatedProfitKz.toFixed(2)]
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + data.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `calculo_importacao_${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1C1E] font-sans selection:bg-blue-100 print:bg-white">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10 print:hidden">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-blue-600 p-2 rounded-xl">
              <Calculator className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight">ImportCalc <span className="text-blue-600">MVP</span></h1>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => window.print()}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
              title="Imprimir / PDF"
            >
              <Printer className="w-5 h-5" />
            </button>
            <button 
              onClick={exportCSV}
              className="p-2 hover:bg-gray-100 rounded-lg text-gray-500 transition-colors"
              title="Exportar CSV"
            >
              <FileSpreadsheet className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8 space-y-8 pb-24 print:py-0">
        {/* Print Header */}
        <div className="hidden print:block mb-8 border-b pb-4">
          <h1 className="text-2xl font-bold">Relatório de Importação</h1>
          <p className="text-sm text-gray-500">Gerado em: {new Date().toLocaleString()}</p>
        </div>

        {/* Section: Inputs */}
        <section className="space-y-6 print:space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Dados de Entrada</h2>
            <div className="h-px flex-1 bg-gray-200"></div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 print:grid-cols-2">
            {/* Product Price */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <DollarSign className="w-4 h-4 text-blue-500" />
                Preço Unitário ($)
              </label>
              <input 
                type="number" 
                value={productPrice}
                onChange={(e) => setProductPrice(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full text-2xl font-semibold bg-transparent border-none focus:ring-0 p-0"
                placeholder="0.00"
              />
            </div>

            {/* Quantity */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <Package className="w-4 h-4 text-blue-500" />
                Quantidade
              </label>
              <div className="flex items-center justify-between">
                <button 
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors print:hidden"
                >
                  <Minus className="w-5 h-5" />
                </button>
                <input 
                  type="number" 
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-full text-2xl font-semibold bg-transparent border-none focus:ring-0 p-0 text-center"
                />
                <button 
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-1 hover:bg-gray-100 rounded-lg transition-colors print:hidden"
                >
                  <Plus className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Shipping */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <Truck className="w-4 h-4 text-blue-500" />
                Custo do Frete ($)
              </label>
              <input 
                type="number" 
                value={shippingCost}
                onChange={(e) => setShippingCost(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full text-2xl font-semibold bg-transparent border-none focus:ring-0 p-0"
                placeholder="0.00"
              />
            </div>

            {/* Tax */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2">
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                  <Percent className="w-4 h-4 text-blue-500" />
                  Taxas / Impostos
                </label>
                <button 
                  onClick={() => setIsTaxPercentage(!isTaxPercentage)}
                  className="text-[10px] font-bold uppercase bg-gray-100 px-2 py-0.5 rounded print:hidden"
                >
                  {isTaxPercentage ? '%' : '$'}
                </button>
              </div>
              <input 
                type="number" 
                value={taxValue}
                onChange={(e) => setTaxValue(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full text-2xl font-semibold bg-transparent border-none focus:ring-0 p-0"
                placeholder="0.00"
              />
            </div>

            {/* Exchange Rate */}
            <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm space-y-2 md:col-span-2 print:col-span-2">
              <label className="flex items-center gap-2 text-sm font-medium text-gray-600">
                <Coins className="w-4 h-4 text-blue-500" />
                Câmbio (1 USD → Kz)
              </label>
              <input 
                type="number" 
                value={exchangeRate}
                onChange={(e) => setExchangeRate(Math.max(0, parseFloat(e.target.value) || 0))}
                className="w-full text-2xl font-semibold bg-transparent border-none focus:ring-0 p-0"
                placeholder="0.00"
              />
            </div>
          </div>
        </section>

        {/* Section: Margin Selection */}
        <section className="space-y-4 print:hidden">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Margem de Lucro</h2>
            <div className="h-px flex-1 bg-gray-200"></div>
          </div>

          <div className="flex flex-wrap gap-2">
            {[0.3, 0.5, 1, 2].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setSelectedMargin(m as MarginType);
                  setManualPriceKz(null); // Reset manual price when changing margin
                }}
                className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold transition-all ${
                  selectedMargin === m && manualPriceKz === null
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                    : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
                }`}
              >
                {(m as number) * 100}%
              </button>
            ))}
            <button
              onClick={() => {
                setSelectedMargin('custom');
                setManualPriceKz(null);
              }}
              className={`flex-1 min-w-[80px] py-3 rounded-xl font-bold transition-all ${
                selectedMargin === 'custom' && manualPriceKz === null
                  ? 'bg-blue-600 text-white shadow-lg shadow-blue-200' 
                  : 'bg-white text-gray-600 border border-gray-200 hover:border-blue-300'
              }`}
            >
              Personalizado
            </button>
          </div>

          <AnimatePresence>
            {selectedMargin === 'custom' && (
              <motion.div 
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: 'auto', opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                className="overflow-hidden"
              >
                <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100 space-y-2">
                  <label className="text-xs font-bold text-blue-600 uppercase tracking-wider">Definir Margem (%)</label>
                  <input 
                    type="range" 
                    min="1" 
                    max="500" 
                    value={customMargin}
                    onChange={(e) => setCustomMargin(parseInt(e.target.value))}
                    className="w-full h-2 bg-blue-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
                  />
                  <div className="flex justify-between text-lg font-bold text-blue-700">
                    <span>{customMargin}%</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Section: Results */}
        <section className="space-y-4">
          <div className="flex items-center gap-2 mb-4">
            <h2 className="text-sm font-bold uppercase tracking-widest text-gray-400">Resultados Estimados</h2>
            <div className="h-px flex-1 bg-gray-200"></div>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {/* Main Result: Suggested Price (Editable) */}
            <div className="bg-gradient-to-br from-blue-600 to-blue-700 p-6 rounded-3xl text-white shadow-xl shadow-blue-100 relative overflow-hidden">
              <div className="relative z-10 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-blue-100 text-xs font-bold uppercase tracking-wider">
                    {manualPriceKz !== null ? 'Preço de Venda (Manual)' : 'Preço de Venda Sugerido (Unid.)'}
                  </span>
                  {manualPriceKz !== null && (
                    <button 
                      onClick={() => setManualPriceKz(null)}
                      className="bg-white/20 hover:bg-white/30 p-1.5 rounded-lg transition-colors print:hidden"
                      title="Resetar para sugerido"
                    >
                      <RotateCcw className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-bold opacity-70">Kz</span>
                  <input 
                    type="number"
                    value={manualPriceKz !== null ? manualPriceKz : Math.round(calculations.suggestedPriceKz)}
                    onChange={(e) => setManualPriceKz(parseFloat(e.target.value) || 0)}
                    className="bg-transparent border-none focus:ring-0 p-0 text-4xl font-black tracking-tight w-full"
                  />
                </div>

                <div className="flex items-center gap-2 pt-2">
                  <span className="bg-white/20 px-2 py-0.5 rounded text-[10px] font-bold">
                    LUCRO: {formatKz(calculations.estimatedProfitKz / quantity)} / unid
                  </span>
                  {manualPriceKz === null && (
                    <span className="text-[10px] font-medium opacity-70 italic">
                      (Baseado em {calculations.marginPercentage.toFixed(0)}% de margem)
                    </span>
                  )}
                </div>
              </div>
              <TrendingUp className="absolute -bottom-4 -right-4 w-32 h-32 text-white/10 rotate-12" />
            </div>

            {/* Secondary Results Grid */}
            <div className="grid grid-cols-2 gap-4 print:grid-cols-2">
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-gray-400 text-[10px] font-bold uppercase block mb-1">Custo Total (USD)</span>
                <div className="text-lg font-bold text-gray-700">{formatUSD(calculations.totalCostUSD)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-gray-400 text-[10px] font-bold uppercase block mb-1">Custo Total (Kz)</span>
                <div className="text-lg font-bold text-gray-700">{formatKz(calculations.totalCostKz)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-gray-400 text-[10px] font-bold uppercase block mb-1">Custo por Unidade</span>
                <div className="text-lg font-bold text-gray-700">{formatKz(calculations.costPerUnitKz)}</div>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-gray-200 shadow-sm">
                <span className="text-gray-400 text-[10px] font-bold uppercase block mb-1">Lucro Total Estimado</span>
                <div className={`text-lg font-bold ${calculations.estimatedProfitKz >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {formatKz(calculations.estimatedProfitKz)}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Info Card */}
        <div className="bg-gray-100 p-4 rounded-2xl flex gap-3 items-start print:hidden">
          <Info className="w-5 h-5 text-gray-400 shrink-0 mt-0.5" />
          <p className="text-xs text-gray-500 leading-relaxed">
            Os cálculos são baseados nos valores inseridos e servem apenas como estimativa. 
            Certifique-se de incluir taxas alfandegárias e custos operacionais adicionais para maior precisão.
          </p>
        </div>
      </main>

      {/* Bottom Action Bar (Mobile-friendly) */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 p-4 md:hidden print:hidden">
        <div className="max-w-2xl mx-auto flex items-center justify-between">
          <div>
            <span className="text-[10px] font-bold text-gray-400 uppercase">Preço de Venda</span>
            <div className="text-lg font-bold text-blue-600">{formatKz(calculations.finalPriceKz)}</div>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={exportCSV}
              className="bg-gray-100 text-gray-600 p-2.5 rounded-xl font-bold transition-colors"
            >
              <Download className="w-5 h-5" />
            </button>
            <button 
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              className="bg-blue-600 text-white px-6 py-2 rounded-xl font-bold text-sm flex items-center gap-2"
            >
              Ajustar
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
