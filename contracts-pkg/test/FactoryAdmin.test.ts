import { expect } from "chai";
import { ethers } from "hardhat";

describe("CreatorTokenFactory admin", () => {
  async function deploy() {
    const [owner, treasury, other, creator] = await ethers.getSigners();
    const f = await (await ethers.getContractFactory("CreatorTokenFactory")).deploy(treasury.address, 0);
    return { f, owner, treasury, other, creator };
  }
  it("only owner can change treasury and launch fee", async () => {
    const { f, other, owner } = await deploy();
    await expect(f.connect(other).setTreasury(other.address)).to.be.revertedWithCustomError(f, "OwnableUnauthorizedAccount");
    await expect(f.connect(other).setLaunchFee(1)).to.be.revertedWithCustomError(f, "OwnableUnauthorizedAccount");
    await f.connect(owner).setLaunchFee(5);
    expect(await f.launchFee()).to.equal(5);
  });
  it("rejects zero treasury", async () => {
    const { f } = await deploy();
    await expect(f.setTreasury(ethers.ZeroAddress)).to.be.revertedWith("zero");
  });
  it("rejects zero treasury in the constructor", async () => {
    const F = await ethers.getContractFactory("CreatorTokenFactory");
    await expect(F.deploy(ethers.ZeroAddress, 0)).to.be.revertedWithCustomError(F, "ZeroAddress");
  });
  it("caps metadata URI length", async () => {
    const { f, creator } = await deploy();
    const long = "ipfs://" + "a".repeat(513);
    await expect(f.connect(creator).createToken("A", "A", ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, long))
      .to.be.revertedWithCustomError(f, "BadParams");
    await f.connect(creator).createToken("A", "A", ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, long.slice(0, 512));
    expect(await f.allTokensLength()).to.equal(1);
  });
  it("paginates getTokens", async () => {
    const { f, creator } = await deploy();
    for (let i = 0; i < 5; i++) await f.connect(creator).createToken(`T${i}`, `T${i}`, ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, "");
    expect((await f.getTokens(0, 3)).length).to.equal(3);
    expect((await f.getTokens(3, 10)).length).to.equal(2);
    expect((await f.getTokens(9, 10)).length).to.equal(0);
  });
  it("paginates a creator's tokens newest first", async () => {
    const { f, creator } = await deploy();
    for (let i = 0; i < 4; i++) await f.connect(creator).createToken(`C${i}`, `C${i}`, ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, "");
    const all = await f.getTokensByCreator(creator.address, 0, 10);
    expect(all.length).to.equal(4);
    expect(all[0]).to.equal(await f.allTokens(3));
    expect(all[3]).to.equal(await f.allTokens(0));
    const page = await f.getTokensByCreator(creator.address, 1, 2);
    expect(page).to.deep.equal([await f.allTokens(2), await f.allTokens(1)]);
    expect((await f.getTokensByCreator(creator.address, 9, 2)).length).to.equal(0);
    expect((await f.getTokensByCreator(creator.address, 0, 0)).length).to.equal(0);
  });
});
