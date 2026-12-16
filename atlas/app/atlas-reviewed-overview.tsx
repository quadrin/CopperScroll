import AtlasSiteNav from "./atlas-site-nav";
import ReviewedIntroduction from "./atlas-reviewed-introduction";

export default function Overview(){
  return <>
    <AtlasSiteNav entry="25" active="introduction"/>
    <main style={{maxWidth:"55rem",margin:"auto",padding:"4rem 1.5rem",lineHeight:1.6}}>
      <h1>What is the Copper Scroll?</h1>
      <p>The Copper Scroll is a metal manuscript found in the Judean Desert in 1952.
        The Atlas lets you read its entries and compare proposed place names with historical maps and archaeological plans.</p>
      <p>Discovery account · W. L. Reed, <cite>BASOR</cite> 135 (1954), pp. 8–13, p. 10.</p>
      <p>The illustrated cave sequence is omitted from this edition.</p>
      <ReviewedIntroduction/>
    </main>
  </>;
}
