import React from "react";
import RoleLayout from "../../components/RoleLayout";
import AddItemModal from "../../components/AddItemModal";
import ItemOverviewContent from "./components/ItemOverviewContent";
import TransactionHistory from "./components/TransactionHistory";

function Manager() {
  const [active, setActive] = React.useState("Manager");
  const [activeTab, setActiveTab] = React.useState("Items");
  const [showAddItemModal, setShowAddItemModal] = React.useState(false);
  const [editingItem, setEditingItem] = React.useState(null);
  const [items, setItems] = React.useState([]);
  const [transactions, setTransactions] = React.useState([]);

  const API_URL = "http://192.168.1.100:5000/api"; // Adjust port if needed

  // Fetch items and transactions from backend
  React.useEffect(() => {
    fetch(`${API_URL}/food`)
      .then((res) => res.json())
      .then((data) => setItems(data))
      .catch((err) => console.error("Failed to fetch items:", err));

    fetch(`${API_URL}/transactions`)
      .then((res) => res.json())
      .then((data) => setTransactions(data))
      .catch((err) => console.error("Failed to fetch transactions:", err));
  }, []);

  // --- CRUD Handlers ---
  const handleSaveItem = async (itemData) => {
    const method = itemData.id ? "PUT" : "POST";
    const url = itemData.id
      ? `${API_URL}/food/${itemData.id}`
      : `${API_URL}/food`;

    // 1. Prepare FormData for file upload
    const formData = new FormData();

    // Capitalize keys to match C# DTO properties (e.g., public string Name { get; set; })
    formData.append("Name", itemData.name);
    formData.append("Quantity", itemData.quantity);
    formData.append("Price", itemData.price);
    formData.append("Status", itemData.status ? 1 : 0);
    formData.append("CategoryId", itemData.categoryId);

    if (itemData.id) {
      formData.append("Id", itemData.id);
    }

    // 2. Append the file if it exists
    if (itemData.image instanceof File) {
      formData.append("ImageFile", itemData.image);
    }

    try {
      const response = await fetch(url, {
        method,
        // 3. IMPORTANT: No "Content-Type" header.
        // The browser automatically sets it to "multipart/form-data" with the correct boundary.
        body: formData,
      });

      if (!response.ok) {
        const errorText = await response.text();

        // Try to parse validation errors to make them readable
        try {
          const errorObj = JSON.parse(errorText);
          if (errorObj.errors) {
            const messages = Object.values(errorObj.errors).flat().join("\n");
            throw new Error(messages);
          }
        } catch (e) {
          // If parsing fails, use the raw text or the inner error
          if (e.message && e.message !== errorText) throw e;
        }
        throw new Error(errorText || "Failed to save item");
      }

      const savedItem = await response.json();

      setItems((prev) => {
        if (method === "PUT") {
          return prev.map((i) => (i.id === savedItem.id ? savedItem : i));
        }
        return [...prev, savedItem];
      });

      setShowAddItemModal(false);
      setEditingItem(null);
    } catch (err) {
      console.error(err);
      alert("Error saving item:\n" + err.message);
    }
  };

  const handleEditItem = (item) => {
    setEditingItem(item);
    setShowAddItemModal(true);
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm("Are you sure you want to delete this item?")) return;

    try {
      const response = await fetch(`${API_URL}/food/${item.id}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete item");

      setItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      console.error(err);
      alert("Error deleting item!");
    }
  };

  const gridTemplate = "grid-cols-[20px_repeat(5,1fr)_60px]";
  const gridGap = "gap-x-9";

  // --- Tab Button ---
  const TabButton = ({ name }) => (
    <button
      onClick={() => setActiveTab(name)}
      className={`px-6 py-2 md:text-xl font-bold transition-colors duration-200 border-b-4 
        ${
          activeTab === name
            ? "text-white border-[#BF7000]"
            : "text-white/50 border-transparent hover:border-white/20"
        }`}
    >
      {name}
    </button>
  );

  return (
    <RoleLayout activeRole={active} onRoleChange={setActive}>
      <div className="w-full max-w-[90vw] md:max-w-[1580px] min-h-[600px] bg-[#212E4A] rounded-lg shadow-lg mt-10 p-7">
        {/* Tab Navigation */}
        <div className="mb-8 border-b border-white/10 flex space-x-6">
          <TabButton name="Items" />
          <TabButton name="Transactions" />
        </div>

        {/* Content */}
        <div className="mt-8">
          {activeTab === "Items" && (
            <ItemOverviewContent
              items={items}
              gridTemplate={gridTemplate}
              gridGap={gridGap}
              handleEditItem={handleEditItem}
              handleDeleteItem={handleDeleteItem}
              setShowAddItemModal={setShowAddItemModal}
            />
          )}
          {activeTab === "Transactions" && (
            <TransactionHistory transactions={transactions} />
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      <AddItemModal
        isOpen={showAddItemModal}
        onClose={() => setShowAddItemModal(false)}
        onSubmit={handleSaveItem}
        initialData={editingItem}
      />
    </RoleLayout>
  );
}

export default Manager;
