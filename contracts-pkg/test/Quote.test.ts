import { expect } from "chai";
import { ethers } from "hardhat";

describe("quoteBuy at the curve cap", () => {
  async function setup() {
    const [, treasury, creator, a] = await ethers.getSigners();
    const f = await (await ethers.getContractFactory("CreatorTokenFactory")).deploy(treasury.address, 0);
    await f.connect(creator).createToken("Q", "Q", ethers.parseEther("1000000"), ethers.parseEther("1"), 7 * 86400, "");
    const t = await ethers.getContractAt("CreatorToken", await f.allTokens(0));
    return { t, a };
  }

  it("caps tokens at the remaining curve supply and refunds the unused ETH", async () => {
    const { t, a } = await setup();
    await ethers.provider.send("hardhat_setBalance", [a.address, "0x" + (10n ** 26n).toString(16)]);
    const huge = ethers.parseEther("100000");
    const [out, used, fee] = await t.quoteBuy(huge);
    expect(out).to.equal(await t.curveSupply());
    expect(used).to.be.gt(0n);
    expect(used).to.be.lt(huge);
    // the fee is 1% of the ETH actually used, within rounding
    expect(fee).to.be.closeTo(used / 100n, 2n);

    const balBefore = await ethers.provider.getBalance(a.address);
    const tx = await t.connect(a).buy(0, { value: huge });
    const rcpt = await tx.wait();
    const spent = balBefore - (await ethers.provider.getBalance(a.address)) - rcpt!.gasUsed * rcpt!.gasPrice;
    expect(spent).to.equal(used);
    expect(await t.balanceOf(a.address)).to.equal(out);
    expect(await t.tokensSold()).to.equal(await t.curveSupply());
  });

  it("a buy with the exact remaining ETH does not overcharge", async () => {
    const { t, a } = await setup();
    // Buy a small slice first, then fill the rest in one go.
    await t.connect(a).buy(0, { value: ethers.parseEther("1") });
    const [, used] = await t.quoteBuy(ethers.parseEther("1000000000"));
    const [out2, used2, fee2] = await t.quoteBuy(used);
    expect(used2).to.be.lte(used);
    expect(fee2).to.be.gt(0n);
    expect(out2).to.be.gt(0n);
  });
});
