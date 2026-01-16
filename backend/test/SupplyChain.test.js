const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("SupplyChain", function () {
    let SupplyChain;
    let supplyChain;
    let owner;
    let addr1;
    let addr2;

    beforeEach(async function () {
        [owner, addr1, addr2] = await ethers.getSigners();
        SupplyChain = await ethers.getContractFactory("SupplyChain");
        supplyChain = await SupplyChain.deploy();
    });

    describe("Product Lifecycle", function () {
        it("Should create a product", async function () {
            await supplyChain.createProduct("Apple", "Fresh Apple", "USA");
            const product = await supplyChain.getProduct(1);
            expect(product.name).to.equal("Apple");
            expect(product.currentOwner).to.equal(owner.address);
        });

        it("Should transfer ownership", async function () {
            await supplyChain.createProduct("Apple", "Fresh Apple", "USA");
            await supplyChain.transferProduct(1, addr1.address, "Sold to Distributor");

            const product = await supplyChain.getProduct(1);
            expect(product.currentOwner).to.equal(addr1.address);

            const history = await supplyChain.getProductHistory(1);
            expect(history.length).to.equal(2); // Created + Transferred
            expect(history[1].action).to.equal("Transferred");
        });

        it("Should fail if non-owner tries to transfer", async function () {
            await supplyChain.createProduct("Apple", "Fresh Apple", "USA");
            await expect(
                supplyChain.connect(addr1).transferProduct(1, addr2.address, "Stolen?")
            ).to.be.revertedWith("Only owner can transfer");
        });

        it("Should update product details", async function () {
            await supplyChain.createProduct("Apple", "Fresh Apple", "USA");
            await supplyChain.updateProduct(1, "In Transit");

            const history = await supplyChain.getProductHistory(1);
            expect(history.length).to.equal(2); // Created + Updated
            expect(history[1].action).to.equal("Updated");
            expect(history[1].details).to.equal("In Transit");
        });
    });
});
