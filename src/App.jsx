import React, { useState, useMemo, useEffect } from 'react';
import { Plus, Trash2, ChefHat, Receipt, DollarSign, PieChart, Info, Scale, Calculator, Save, BookOpen, X } from 'lucide-react';

export default function App() {
  const [recipeName, setRecipeName] = useState('Mi Nueva Receta');
  const [profitMargin, setProfitMargin] = useState(50);
  const [ingredients, setIngredients] = useState([
    { id: crypto.randomUUID(), name: '', priceBought: '', qtyBought: '', qtyUsed: '', unit: 'g' }
  ]);

  // Estado para las recetas guardadas y el panel lateral
  const [savedRecipes, setSavedRecipes] = useState([]);
  const [showSavedRecipes, setShowSavedRecipes] = useState(false);

  // Cargar recetas del localStorage al iniciar
  useEffect(() => {
    const localData = localStorage.getItem('pwa_recetas_guardadas');
    if (localData) {
      try {
        setSavedRecipes(JSON.parse(localData));
      } catch (e) {
        console.error("Error al cargar las recetas guardadas", e);
      }
    }
  }, []);

  // Guardar en localStorage cada vez que cambian las recetas guardadas
  useEffect(() => {
    localStorage.setItem('pwa_recetas_guardadas', JSON.stringify(savedRecipes));
  }, [savedRecipes]);

  // Unidades de medida disponibles
  const units = [
    { value: 'g', label: 'Gramos (g)' },
    { value: 'kg', label: 'Kilos (kg)' },
    { value: 'ml', label: 'Mililitros (ml)' },
    { value: 'L', label: 'Litros (L)' },
    { value: 'un', label: 'Unidades (un)' },
    { value: 'oz', label: 'Onzas (oz)' },
    { value: 'lb', label: 'Libras (lb)' },
  ];

  // Funciones para manejar los ingredientes
  const addIngredient = () => {
    setIngredients([
      ...ingredients,
      { id: crypto.randomUUID(), name: '', priceBought: '', qtyBought: '', qtyUsed: '', unit: 'g' }
    ]);
  };

  const removeIngredient = (id) => {
    if (ingredients.length > 1) {
      setIngredients(ingredients.filter(ing => ing.id !== id));
    } else {
      setIngredients([{ id: crypto.randomUUID(), name: '', priceBought: '', qtyBought: '', qtyUsed: '', unit: 'g' }]);
    }
  };

  const updateIngredient = (id, field, value) => {
    setIngredients(ingredients.map(ing =>
      ing.id === id ? { ...ing, [field]: value } : ing
    ));
  };

  // Cálculos principales
  const { totalCost, calculatedIngredients } = useMemo(() => {
    let total = 0;
    const calcIngs = ingredients.map(ing => {
      const price = parseFloat(ing.priceBought) || 0;
      const bought = parseFloat(ing.qtyBought) || 0;
      const used = parseFloat(ing.qtyUsed) || 0;

      let cost = 0;
      if (bought > 0) {
        cost = (price / bought) * used;
      }

      total += cost;
      return { ...ing, cost };
    });

    return { totalCost: total, calculatedIngredients: calcIngs };
  }, [ingredients]);

  const sellingPrice = useMemo(() => {
    const margin = parseFloat(profitMargin) || 0;
    return totalCost * (1 + (margin / 100));
  }, [totalCost, profitMargin]);

  // Formateador de moneda
  const formatCurrency = (value) => {
    const validValue = isNaN(value) ? 0 : value;
    return new Intl.NumberFormat('es-PY', {
      style: 'currency',
      currency: 'PYG',
      minimumFractionDigits: 0,
      maximumFractionDigits: 2
    }).format(validValue);
  };

  // --- Funciones para manejar Recetas Guardadas ---

  const saveCurrentRecipe = () => {
    // Validar que al menos haya un ingrediente con datos
    const hasData = ingredients.some(ing => ing.name.trim() !== '' || parseFloat(ing.priceBought) > 0);
    if (!hasData && recipeName === 'Mi Nueva Receta') {
      alert("Agrega algunos ingredientes antes de guardar la receta.");
      return;
    }

    const newRecipe = {
      id: crypto.randomUUID(),
      name: recipeName,
      profitMargin,
      ingredients,
      totalCost,
      sellingPrice,
      dateSaved: new Date().toISOString()
    };

    // Si ya existe una receta con el mismo nombre, podríamos preguntar si sobreescribir. 
    // Por simplicidad en este caso, solo la añadimos a la lista. 
    // (Opcional: puedes cambiar la lógica para actualizar si tienen el mismo ID).

    // Verificamos si existe una receta con mismo nombre para actualizar o crear nueva
    const existingIndex = savedRecipes.findIndex(r => r.name.toLowerCase() === recipeName.toLowerCase());

    let updatedRecipes;
    if (existingIndex >= 0) {
      if (window.confirm(`Ya existe una receta llamada "${recipeName}". ¿Deseas sobreescribirla?`)) {
        updatedRecipes = [...savedRecipes];
        // Mantener el ID original pero actualizar el resto
        updatedRecipes[existingIndex] = { ...newRecipe, id: savedRecipes[existingIndex].id };
      } else {
        return; // El usuario canceló
      }
    } else {
      updatedRecipes = [...savedRecipes, newRecipe];
    }

    setSavedRecipes(updatedRecipes);
    alert('¡Receta guardada exitosamente!');
  };

  const loadRecipe = (recipe) => {
    if (window.confirm('¿Estás seguro de cargar esta receta? Se perderán los datos actuales no guardados.')) {
      setRecipeName(recipe.name);
      setProfitMargin(recipe.profitMargin);
      // Asegurar que cada ingrediente tenga un ID único al cargar para evitar problemas de key en React
      const mappedIngredients = recipe.ingredients.map(ing => ({
        ...ing,
        id: ing.id || crypto.randomUUID()
      }));
      setIngredients(mappedIngredients.length > 0 ? mappedIngredients : [{ id: crypto.randomUUID(), name: '', priceBought: '', qtyBought: '', qtyUsed: '', unit: 'g' }]);
      setShowSavedRecipes(false); // Cerrar panel
    }
  };

  const deleteRecipe = (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar esta receta permanentemente?')) {
      setSavedRecipes(savedRecipes.filter(r => r.id !== id));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 relative overflow-x-hidden">

      {/* Navbar Superior Fijo p/ PWA feeling */}
      <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm px-4 md:px-8 py-3 flex justify-between items-center">
        <div className="flex items-center gap-2">
          <div className="bg-blue-600 text-white p-2 rounded-lg">
            <ChefHat size={20} />
          </div>
          <h1 className="font-bold text-lg text-slate-800 hidden sm:block">Costos Recetas Pro</h1>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={saveCurrentRecipe}
            className="flex items-center gap-2 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-4 py-2 border border-emerald-200 rounded-lg font-semibold text-sm transition-colors"
          >
            <Save size={16} />
            <span className="hidden sm:inline">Guardar Receta</span>
          </button>
          <button
            onClick={() => setShowSavedRecipes(true)}
            className="flex items-center gap-2 bg-slate-100 text-slate-700 hover:bg-slate-200 px-4 py-2 border border-slate-200 rounded-lg font-semibold text-sm transition-colors relative"
          >
            <BookOpen size={16} />
            <span className="hidden sm:inline">Mis Recetas</span>
            {savedRecipes.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-[10px] w-4 h-4 rounded-full flex items-center justify-center font-bold">
                {savedRecipes.length}
              </span>
            )}
          </button>
        </div>
      </div>

      <div className="max-w-5xl mx-auto space-y-6 pt-6 p-4 md:p-8">

        {/* Encabezado */}
        <header className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 w-full md:w-auto">
            <input
              type="text"
              value={recipeName}
              onChange={(e) => setRecipeName(e.target.value)}
              className="text-2xl font-bold bg-transparent border-none focus:ring-0 p-0 text-slate-800 w-full md:w-auto placeholder-slate-400 focus:outline-none focus:border-b-2 focus:border-blue-500 transition-colors"
              placeholder="Nombre de la receta"
            />
          </div>

          <div className="flex items-center gap-4 w-full md:w-auto bg-slate-50 p-3 rounded-xl border border-slate-100">
            <div className="flex items-center gap-2 shrink-0">
              <PieChart size={20} className="text-slate-500" />
              <label className="text-sm font-medium text-slate-600 whitespace-nowrap">Margen de Ganancia:</label>
            </div>
            <div className="relative flex items-center">
              <input
                type="number"
                value={profitMargin}
                onChange={(e) => setProfitMargin(e.target.value)}
                className="w-24 pl-3 pr-8 py-2 border border-slate-300 rounded-lg text-right font-bold focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                placeholder="0"
                min="0"
              />
              <span className="absolute right-3 text-slate-500 font-bold">%</span>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Lista de Ingredientes */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
              <div className="p-4 bg-slate-50 border-b border-slate-200 flex justify-between items-center">
                <h2 className="font-semibold text-lg flex items-center gap-2">
                  <Receipt size={20} className="text-slate-500" />
                  Ingredientes
                </h2>
                <span className="text-xs bg-blue-100 text-blue-700 px-3 py-1 rounded-full font-bold">
                  {ingredients.length} item(s)
                </span>
              </div>

              <div className="p-4 space-y-5">
                <div className="bg-blue-50 border border-blue-100 text-blue-700 text-sm p-4 rounded-xl flex gap-3 items-start">
                  <Info size={20} className="shrink-0 mt-0.5 text-blue-500" />
                  <p>Asegúrate de que <strong>"Cant. Comprada"</strong> sea el peso real del paquete. Si la manteca trae 200g, pon 200, no 1000.</p>
                </div>

                {calculatedIngredients.map((ingredient, index) => (
                  <div key={ingredient.id} className="group flex flex-col p-5 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-blue-400 hover:shadow-md transition-all relative">

                    {/* Fila superior: Nombre y Botón eliminar */}
                    <div className="flex justify-between items-center mb-4">
                      <input
                        type="text"
                        placeholder={`Ingrediente ${index + 1} (ej. Harina)`}
                        value={ingredient.name}
                        onChange={(e) => updateIngredient(ingredient.id, 'name', e.target.value)}
                        className="w-full font-bold text-lg text-slate-800 border-b-2 border-slate-100 hover:border-slate-300 focus:border-blue-500 focus:outline-none placeholder-slate-300 bg-transparent transition-colors pb-1"
                      />
                      <button
                        onClick={() => removeIngredient(ingredient.id)}
                        className="ml-3 p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                        title="Eliminar ingrediente"
                      >
                        <Trash2 size={20} />
                      </button>
                    </div>

                    {/* Grid de Inputs */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

                      {/* Unidad */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-500 font-bold uppercase tracking-wider flex items-center gap-1">
                          <Scale size={14} /> Unidad
                        </label>
                        <select
                          value={ingredient.unit}
                          onChange={(e) => updateIngredient(ingredient.id, 'unit', e.target.value)}
                          className="w-full p-2.5 text-sm font-medium border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all bg-white text-slate-700"
                        >
                          {units.map(u => (
                            <option key={u.value} value={u.value}>{u.label}</option>
                          ))}
                        </select>
                      </div>

                      {/* Precio Compra */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-slate-500 font-bold uppercase tracking-wider">Precio Pagado</label>
                        <input
                          type="number"
                          placeholder="0"
                          value={ingredient.priceBought}
                          onChange={(e) => updateIngredient(ingredient.id, 'priceBought', e.target.value)}
                          className="w-full p-2.5 text-sm font-medium border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-100 focus:border-blue-500 outline-none transition-all"
                        />
                      </div>

                      {/* Cantidad Comprada */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Cant. Comprada</label>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="0"
                            value={ingredient.qtyBought}
                            onChange={(e) => updateIngredient(ingredient.id, 'qtyBought', e.target.value)}
                            className="w-full p-2.5 pr-8 text-sm font-medium border border-emerald-300 bg-emerald-50 rounded-lg focus:ring-2 focus:ring-emerald-200 focus:border-emerald-500 outline-none transition-all"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span className="text-emerald-700 font-bold text-xs">{ingredient.unit}</span>
                          </div>
                        </div>
                      </div>

                      {/* Cantidad a Usar */}
                      <div className="space-y-1.5">
                        <label className="text-xs text-amber-600 font-bold uppercase tracking-wider">Cant. a Usar</label>
                        <div className="relative">
                          <input
                            type="number"
                            placeholder="0"
                            value={ingredient.qtyUsed}
                            onChange={(e) => updateIngredient(ingredient.id, 'qtyUsed', e.target.value)}
                            className="w-full p-2.5 pr-8 text-sm font-medium border border-amber-300 bg-amber-50 rounded-lg focus:ring-2 focus:ring-amber-200 focus:border-amber-500 outline-none transition-all"
                          />
                          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                            <span className="text-amber-700 font-bold text-xs">{ingredient.unit}</span>
                          </div>
                        </div>
                      </div>

                    </div>

                    {/* Fila de Costo Calculado */}
                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between bg-blue-50/50 -mx-5 -mb-5 p-4 rounded-b-xl">
                      <div className="flex items-center gap-2 text-blue-700">
                        <Calculator size={18} />
                        <span className="text-sm font-semibold">Costo por ingrediente:</span>
                      </div>
                      <div className="text-xl font-black text-blue-700">
                        {formatCurrency(ingredient.cost)}
                      </div>
                    </div>

                  </div>
                ))}

                <button
                  onClick={addIngredient}
                  className="w-full py-4 border-2 border-dashed border-slate-300 rounded-xl text-slate-600 font-bold hover:border-blue-500 hover:text-blue-700 hover:bg-blue-50 transition-all flex items-center justify-center gap-2 mt-4"
                >
                  <Plus size={24} />
                  Añadir nuevo ingrediente
                </button>
              </div>
            </div>
          </div>

          {/* Panel de Resumen Financiero */}
          <div className="lg:col-span-1">
            <div className="bg-slate-800 rounded-2xl shadow-xl border border-slate-700 p-6 text-white sticky top-24">
              <h2 className="font-bold text-xl flex items-center gap-2 mb-6 text-slate-100">
                <DollarSign size={24} className="text-emerald-400" />
                Resumen Financiero
              </h2>

              <div className="space-y-6">
                <div className="bg-slate-700/60 p-5 rounded-xl border border-slate-600">
                  <p className="text-slate-300 text-sm font-semibold mb-1 uppercase tracking-wider">Costo Total (Receta)</p>
                  <p className="text-3xl font-black text-white tracking-tight break-all">
                    {formatCurrency(totalCost)}
                  </p>
                </div>

                <div className="space-y-3 px-1">
                  <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                    <span className="text-slate-300 font-medium">Margen Deseado</span>
                    <span className="font-bold text-emerald-400 text-base">+{profitMargin || 0}%</span>
                  </div>
                  <div className="flex justify-between items-center text-sm border-b border-slate-700 pb-3">
                    <span className="text-slate-300 font-medium">Ganancia Neta</span>
                    <span className="font-bold text-white text-base">
                      {formatCurrency(sellingPrice - totalCost)}
                    </span>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 rounded-xl shadow-inner mt-6 border border-emerald-400">
                  <p className="text-emerald-100 text-sm font-bold mb-1 uppercase tracking-wider drop-shadow-sm">Precio de Venta</p>
                  <p className="text-4xl font-black text-white drop-shadow-md break-all">
                    {formatCurrency(sellingPrice)}
                  </p>
                </div>

              </div>
            </div>
          </div>

        </div>
      </div>

      {/* MODAL / PANEL LATERAL MIS RECETAS */}
      {showSavedRecipes && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex justify-end">
          <div className="bg-white w-full max-w-md h-full shadow-2xl flex flex-col animate-in slide-in-from-right-full duration-200">

            <div className="p-4 border-b border-slate-200 flex justify-between items-center bg-slate-50">
              <h2 className="text-lg font-bold flex items-center gap-2 text-slate-800">
                <BookOpen size={20} className="text-blue-600" /> Mis Recetas Guardadas
              </h2>
              <button
                onClick={() => setShowSavedRecipes(false)}
                className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-200 rounded-lg"
              >
                <X size={20} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {savedRecipes.length === 0 ? (
                <div className="text-center py-10 flex flex-col items-center opacity-60">
                  <BookOpen size={48} className="mb-3 text-slate-300" />
                  <p className="font-medium text-slate-500">Aún no hay recetas guardadas.</p>
                  <p className="text-sm text-slate-400 mt-2">Usa el botón "Guardar Receta" para almacenar tus cálculos aquí.</p>
                </div>
              ) : (
                savedRecipes.map(recipe => {
                  const date = new Date(recipe.dateSaved);
                  return (
                    <div key={recipe.id} className="border border-slate-200 rounded-xl p-4 bg-white shadow-sm hover:border-blue-300 hover:shadow-md transition-all group">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h3 className="font-bold text-slate-800 text-lg">{recipe.name}</h3>
                          <p className="text-xs text-slate-400 block">
                            Guardada el {date.toLocaleDateString()}
                          </p>
                        </div>
                        <button
                          onClick={(e) => { e.stopPropagation(); deleteRecipe(recipe.id); }}
                          className="text-slate-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-md transition-colors"
                          title="Eliminar receta guardada"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>

                      <div className="flex gap-4 mt-3 mb-4">
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase">Costo Total</p>
                          <p className="font-semibold text-slate-700">{formatCurrency(recipe.totalCost)}</p>
                        </div>
                        <div>
                          <p className="text-[10px] font-bold text-slate-500 uppercase">Precio Venta</p>
                          <p className="font-bold text-emerald-600">{formatCurrency(recipe.sellingPrice)}</p>
                        </div>
                      </div>

                      <button
                        onClick={() => loadRecipe(recipe)}
                        className="w-full bg-blue-50 text-blue-700 hover:bg-blue-600 hover:text-white border border-blue-200 font-semibold py-2 rounded-lg text-sm transition-colors text-center"
                      >
                        Cargar esta receta
                      </button>
                    </div>
                  )
                })
              )}
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
