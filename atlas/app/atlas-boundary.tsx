"use client";

import {Component, type ReactNode} from 'react';

type Props = {children:ReactNode; fallback:ReactNode; at?:string};
/** When a part cannot be fetched or drawn, `fallback` stands in its place and
 * the rest of the page keeps working. Another address is tried afresh. */
export default class Boundary extends Component<Props, {failed:boolean}> {
 state = {failed:false};
 static getDerivedStateFromError() { return {failed:true}; }
 componentDidUpdate(before:Props) { if(this.state.failed && before.at!==this.props.at) this.setState({failed:false}); }
 render() { return this.state.failed ? this.props.fallback : this.props.children; }
}
/** A script that did not arrive is only asked for again when the page is loaded again. */
export function Reload({children}:{children:string}) {
 return <>{children} <button type="button" className="at-key" onClick={()=>location.reload()}>Reload the page</button></>;
}
