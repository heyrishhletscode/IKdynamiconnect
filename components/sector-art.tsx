import type { SectorId } from "@/lib/sectors";
import { Icon } from "./icon";

export function SectorArt({ sector, large = false }: { sector: SectorId; large?: boolean }) {
  return <div className={`sector-art art-${sector} ${large ? "art-large" : ""}`} aria-hidden="true">
    <div className="art-grid" />
    {sector === "telecom" && <><div className="signal-ring ring-a" /><div className="signal-ring ring-b" /><div className="signal-ring ring-c" /><div className="sim-card"><span>IK <b>connect</b></span><div className="sim-chip"><i /><i /><i /><i /><i /><i /></div><small>CONNECT. WITHOUT LIMITS.</small><Icon name="telecom" /></div><span className="art-float float-a">IoT</span><span className="art-float float-b">5G READY</span></>}
    {sector === "cloud" && <><div className="cloud-orbit" /><div className="cloud-shape"><Icon name="cloud" /></div><div className="server server-one"><i /><i /><i /><span /></div><div className="server server-two"><i /><i /><i /><span /></div><span className="art-float float-a">Built to scale</span><span className="art-float float-b">∞ POSSIBILITIES</span></>}
    {sector === "consultancy" && <><div className="people-arch arch-one"><i /></div><div className="people-arch arch-two"><i /></div><div className="people-arch arch-three"><i /></div><span className="art-float float-a">Talent meets opportunity</span><span className="art-spark"><Icon name="spark" /></span></>}
    {sector === "fintech" && <><div className="finance-circle" /><div className="payment-card payment-back" /><div className="payment-card payment-front"><span>IK <b>connect</b></span><Icon name="fintech" /><div className="card-number">•••• &nbsp; •••• &nbsp; ••••</div><small>YOUR NEXT CHAPTER</small></div><span className="art-float float-a">A step forward</span><span className="art-float float-b"><Icon name="shield" /> More clarity</span></>}
  </div>;
}
