import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import SupplyChainABI from './artifacts/SupplyChain.json';

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const Button = ({ children, onClick, className, disabled }) => (
  <motion.button
    whileHover={{ scale: 1.05 }}
    whileTap={{ scale: 0.95 }}
    onClick={onClick}
    disabled={disabled}
    className={cn(
      "px-6 py-2 rounded-xl font-semibold transition-all",
      "bg-gradient-to-r from-blue-500 to-purple-600 shadow-lg shadow-blue-500/20",
      "disabled:opacity-50 disabled:cursor-not-allowed",
      className
    )}
  >
    {children}
  </motion.button>
);

const Input = ({ ...props }) => (
  <input
    {...props}
    className="w-full px-4 py-2 rounded-lg bg-white/5 border border-white/10 focus:border-blue-500 focus:outline-none transition-colors"
  />
);

export default function App() {
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);
  const [view, setView] = useState('home');
  const [loading, setLoading] = useState(false);
  const [searchId, setSearchId] = useState('');
  const [currentProduct, setCurrentProduct] = useState(null);
  const [history, setHistory] = useState([]);

  // Form states
  const [formData, setFormData] = useState({ name: '', description: '', origin: '' });
  const [actionData, setActionData] = useState({ newOwner: '', details: '' }); // For transfer/update

  const connectWallet = async () => {
    if (!window.ethereum) return alert("Please install MetaMask!");
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const network = await provider.getNetwork();
      console.log("Connected to chain:", network.chainId);

      if (network.chainId !== 31337n) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: '0x7A69' }], // 31337 in hex
          });
        } catch (switchError) {
          // This error code indicates that the chain has not been added to MetaMask.
          if (switchError.code === 4902) {
            try {
              await window.ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [{
                  chainId: '0x7A69',
                  chainName: 'Hardhat Localhost',
                  nativeCurrency: { name: 'ETH', symbol: 'ETH', decimals: 18 },
                  rpcUrls: ['http://127.0.0.1:8545']
                }]
              });
            } catch (addError) {
              alert("Please manually switch to Localhost 8545 (Chain ID 31337)");
            }
          }
        }
      }

      const signer = await provider.getSigner();
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);

      setAccount(accounts[0]);

      const sc = new ethers.Contract(CONTRACT_ADDRESS, SupplyChainABI.abi, signer);
      setContract(sc);
    } catch (error) {
      console.error(error);
      alert("Failed to connect wallet");
    }
  };

  const createProduct = async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const tx = await contract.createProduct(formData.name, formData.description, formData.origin);
      await tx.wait();
      alert("Product created!");
      setFormData({ name: '', description: '', origin: '' });
    } catch (error) {
      console.error(error);
      alert("Error creating product: " + (error.reason || error.message));
    }
    setLoading(false);
  };

  const loadProduct = async (id) => {
    if (!contract) return;
    setLoading(true);
    try {
      const p = await contract.getProduct(id);
      const h = await contract.getProductHistory(id);
      setCurrentProduct(p);
      setHistory(h);
    } catch (error) {
      console.error(error);
      alert("Product not found");
      setCurrentProduct(null);
    }
    setLoading(false);
  };

  const transferProduct = async () => {
    if (!contract || !currentProduct) return;
    setLoading(true);
    try {
      const tx = await contract.transferProduct(currentProduct.id, actionData.newOwner, actionData.details);
      await tx.wait();
      alert("Ownership transferred!");
      setActionData({ newOwner: '', details: '' });
      loadProduct(currentProduct.id); // Refresh
    } catch (error) {
      console.error(error);
      alert("Error transferring: " + (error.reason || error.message));
    }
    setLoading(false);
  };

  const updateProduct = async () => {
    if (!contract || !currentProduct) return;
    setLoading(true);
    try {
      const tx = await contract.updateProduct(currentProduct.id, actionData.details);
      await tx.wait();
      alert("Status updated!");
      setActionData({ newOwner: '', details: '' });
      loadProduct(currentProduct.id); // Refresh
    } catch (error) {
      console.error(error);
      alert("Error updating: " + (error.reason || error.message));
    }
    setLoading(false);
  };

  const isOwner = currentProduct && account && currentProduct.currentOwner.toLowerCase() === account.toLowerCase();

  return (
    <div className="min-h-screen p-8 font-sans">
      <nav className="flex justify-between items-center mb-12 glass-panel p-4 rounded-2xl">
        <h1 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-400">
          ChainTrack
        </h1>
        <div className="flex gap-4">
          <button onClick={() => setView('home')} className="hover:text-blue-400 transition">Home</button>
          <button onClick={() => setView('create')} className="hover:text-blue-400 transition">Create</button>
          <button onClick={() => setView('track')} className="hover:text-blue-400 transition">Track</button>
        </div>
        {!account ? (
          <Button onClick={connectWallet}>Connect Wallet</Button>
        ) : (
          <div className="flex gap-2 items-center">
            <div className="text-xs bg-black/30 px-2 py-1 rounded text-gray-400">
              Chain: {window.ethereum?.chainId ? parseInt(window.ethereum.chainId, 16) : 'Unknown'}
            </div>
            <div className="text-sm font-mono bg-white/10 px-3 py-1 rounded-full">
              {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          </div>
        )}
      </nav>

      <main className="max-w-4xl mx-auto">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center space-y-8"
            >
              <h2 className="text-5xl font-bold leading-tight">
                Transparent Supply Chain <br />
                <span className="text-blue-500">Powered by Blockchain</span>
              </h2>
              <p className="text-xl text-gray-400 max-w-2xl mx-auto">
                Track products from origin to consumer with immutable history and complete transparency.
              </p>
              <div className="flex justify-center gap-4">
                <Button onClick={() => setView('track')}>Start Tracking</Button>
                <Button onClick={() => setView('create')} className="bg-none bg-white/5 border border-white/10">Tokenize Product</Button>
              </div>
            </motion.div>
          )}

          {view === 'create' && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="glass-panel p-8 rounded-2xl space-y-6"
            >
              <h3 className="text-2xl font-bold">New Product</h3>
              <Input placeholder="Product Name" value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
              <Input placeholder="Description" value={formData.description} onChange={e => setFormData({ ...formData, description: e.target.value })} />
              <Input placeholder="Origin Location" value={formData.origin} onChange={e => setFormData({ ...formData, origin: e.target.value })} />
              <Button onClick={createProduct} disabled={loading}>{loading ? 'Creating...' : 'Create Product'}</Button>
            </motion.div>
          )}

          {view === 'track' && (
            <motion.div
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-8"
            >
              <div className="flex gap-4">
                <Input
                  placeholder="Enter Product ID"
                  value={searchId}
                  onChange={e => setSearchId(e.target.value)}
                />
                <Button onClick={() => loadProduct(searchId)} disabled={loading}>Search</Button>
              </div>

              {currentProduct && (
                <div className="glass-panel p-6 rounded-2xl space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-3xl font-bold">{currentProduct.name}</h3>
                      <p className="text-gray-400">{currentProduct.description}</p>
                      <p className="text-xs text-gray-500 mt-1">Origin: {currentProduct.origin}</p>
                    </div>
                    <div className={`px-3 py-1 rounded-full text-sm ${currentProduct.isActive ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {currentProduct.isActive ? 'Active' : 'Archived'}
                    </div>
                  </div>

                  {isOwner && (
                    <div className="mt-6 p-4 bg-white/5 rounded-xl border border-white/10">
                      <h4 className="font-semibold mb-3">Owner Actions</h4>
                      <div className="flex flex-col gap-3">
                        <div className="flex gap-2">
                          <Input
                            placeholder="Location / Details"
                            value={actionData.details}
                            onChange={e => setActionData({ ...actionData, details: e.target.value })}
                          />
                          <Button onClick={updateProduct} disabled={loading} className="whitespace-nowrap">Update Status</Button>
                        </div>
                        <div className="flex gap-2">
                          <Input
                            placeholder="New Owner Address"
                            value={actionData.newOwner}
                            onChange={e => setActionData({ ...actionData, newOwner: e.target.value })}
                          />
                          <Button onClick={transferProduct} disabled={loading} className="whitespace-nowrap bg-gradient-to-r from-orange-500 to-red-600">Transfer Ownership</Button>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="border-t border-white/10 pt-4 mt-6">
                    <h4 className="text-lg font-semibold mb-4">Journey History</h4>
                    <div className="space-y-6 relative border-l-2 border-white/10 ml-3 pl-8">
                      {history.map((item, i) => (
                        <div key={i} className="relative">
                          <div className="absolute -left-[39px] w-5 h-5 rounded-full bg-blue-500 border-4 border-[#0f3460]" />
                          <div className="glass-panel p-4 rounded-xl">
                            <div className="flex justify-between mb-2">
                              <span className="font-bold text-blue-400">{item.action}</span>
                              <span className="text-xs text-gray-500">{new Date(Number(item.timestamp) * 1000).toLocaleString()}</span>
                            </div>
                            <p className="text-sm">{item.details}</p>
                            <p className="text-xs text-gray-600 mt-2 font-mono break-all">{item.actor}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
