import { expect } from "chai";
import { ethers } from "hardhat";

describe("CreatorTokenLens extras", () => {
  async function setup() {
    const [, treasury, creator] = await ethers.getSigners();
    const factory = await (await ethers.getContractFactory("CreatorTokenFactory")).deploy(treasury.address, ethers.parseEther("0.01"));
    const lens = await (await ethers.getContractFactory("CreatorTokenLens")).deploy();
    await factory.connect(creator).createToken("Lens", "LENS", ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, "", { value: ethers.parseEther("0.01") });
    return { treasury, creator, factory, lens };
  }

  it("returns factory info in one call", async () => {
    const { treasury, factory, lens } = await setup();
    const info = await lens.factoryInfo(await factory.getAddress());
    expect(info.factory).to.equal(await factory.getAddress());
    expect(info.treasury).to.equal(treasury.address);
    expect(info.launchFee).to.equal(ethers.parseEther("0.01"));
    expect(info.tokenCount).to.equal(1);
  });
});
