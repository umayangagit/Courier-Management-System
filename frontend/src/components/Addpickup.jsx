import React, { useState} from 'react';
import './Addpickup.css';
import Layout from "./Layout";

export default function AddPickup() {
  const [formData, setFormData] = useState({
    pickupDate: '',
    pickupTime: '',
    pickupType: '',
    receiverName: '',
    receiverTel: '',
    district: '',
    receiverAddress: '',
    receiverEmail: '',
    quantity: '', 
    paymentMethod: '',
    amount: 0
  });


     const today = new Date().toISOString().split("T")[0];
    
     const now = new Date();
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const currentTime = `${hours}:${minutes}`; // "HH:MM"


  // call API when district or quantity changes

const handleChange = async (e) => {
  const { name, value } = e.target;

  // For quantity, convert to number
  let newValue = name === 'quantity' ? (parseInt(value, 10) || 1) : value;

   if (name === "receiverTel") {
      newValue = value.replace(/[^0-9]/g, "").slice(0, 10);
    }

  // Prepare new state snapshot and update state
  const newFormData = { ...formData, [name]: newValue };
  setFormData(newFormData);

  // If district or quantity changed, recalc amount
  if (name === 'district' || name === 'quantity') {
    try {
      const token = localStorage.getItem('token');
      const districtToFetch = newFormData.district;
      const qty = Number(newFormData.quantity) || 1;

      if (!districtToFetch) {
        // no district selected yet — clear amount or leave 0
        setFormData(prev => ({ ...prev, amount: 0 }));
        return;
      }

      const res = await fetch(
        `http://localhost:5000/api/addpickup/getdeliverycharge?district=${districtToFetch}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json'
          }
        }
      );

      const data = await res.json();

      if (!res.ok) {
        // log server error so you can see why fetch failed
        console.error('getDeliveryCharge error:', res.status, data);
        return;
      }

      // success — set amount
      const perUnit = Number(data.deliveryCharge) || 0;
      setFormData(prev => ({ ...prev, amount: perUnit * qty }));
    } catch (err) {
      console.error('Error fetching delivery charge:', err);
    }
  }
};



  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('token');

      const res = await fetch('http://localhost:5000/api/addpickup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (res.ok) {
        alert('Pickup created successfully! Tracking ID: ' + data.pickup.trackingId);
        setFormData({
          pickupDate: '',
          pickupTime: '',
          pickupType: '',
          receiverName: '',
          receiverTel: '',
          district: '',
          receiverAddress: '',
          receiverEmail: '',
          quantity: '',
          paymentMethod: '',
        });
      } else {
        alert(data.message || 'Failed to create pickup');
      }
    } catch (err) {
      console.error('Error submitting form:', err);
      alert('Something went wrong');
    }
  };

  return (
    
    <div className=".page-layout">
      <Layout/>
    <div className="pickup-container">
      <div className="pickup-header">
        <h2>Add pickup</h2>
      </div>
      <form className="pickup-form" onSubmit={handleSubmit}>
        <div className="form-grid">
          <input type="date" name="pickupDate" value={formData.pickupDate} onChange={handleChange} placeholder='PickUp Date' min={today}  required />
          <input type="time" name="pickupTime" value={formData.pickupTime} onChange={handleChange} placeholder='PickUp Time' min={currentTime} required />
          <select name="pickupType" placeholder="Pickup Type" value={formData.pickupType} onChange={handleChange} required>
            <option value="" disabled>Pickup Type</option>
            <option value="Document">Document</option>
            <option value="Parcel">Parcel</option>
            <option value="Food">Food</option>  Liquid / Hazardous Goods 
            <option value="Fragile Items">Fragile Items</option>
            <option value="Heavy / Bulk Items">Heavy / Bulk Items</option>
            <option value="Liquid / Hazardous Goods">Liquid / Hazardous Goods</option>
            <option value="Clothing / Textile">Clothing / Textile</option>
            <option value="Other">Other</option>
          </select>
          <input type="text" name="receiverName" placeholder="Receiver Name" value={formData.receiverName} onChange={handleChange} required />
          <input type="tel" name="receiverTel" placeholder="Receiver Tel" value={formData.receiverTel} onChange={handleChange} required />
          <select name="district" placeholder="District" value={formData.district} onChange={handleChange} required>
            <option value="" disabled>District</option>
            <option value="colombo">Colombo</option>
            <option value="gampaha">Gampaha</option>
            <option value="kalutara">Kalutara</option>
            <option value="kandy">Kandy</option>
            <option value="matale">Matale</option>
            <option value="nuwara-eliya">Nuwara Eliya</option>
            <option value="galle">Galle</option>
            <option value="matara">Matara</option>
            <option value="hambantota">Hambantota</option>
            <option value="jaffna">Jaffna</option>
            <option value="kilinochchi">Kilinochchi</option>
            <option value="mannar">Mannar</option>
            <option value="vavuniya">Vavuniya</option>
            <option value="mullaitivu">Mullaitivu</option>
            <option value="batticaloa">Batticaloa</option>
            <option value="ampara">Ampara</option>
            <option value="trincomalee">Trincomalee</option>
            <option value="kurunegala">Kurunegala</option>
            <option value="puttalam">Puttalam</option>
            <option value="anuradhapura">Anuradhapura</option>
            <option value="polonnaruwa">Polonnaruwa</option>
            <option value="badulla">Badulla</option>
            <option value="monaragala">Monaragala</option>
            <option value="ratnapura">Ratnapura</option>
            <option value="kegalle">Kegalle</option>

          </select>
          <input type="text" name="receiverAddress" placeholder="Receiver Address" value={formData.receiverAddress} onChange={handleChange} required />
          <input type="email" name="receiverEmail" placeholder="Receiver Email" value={formData.receiverEmail} onChange={handleChange} required />
          <input type="number" name="quantity" placeholder="Quantity" value={formData.quantity} onChange={handleChange} required />
          <select name="paymentMethod" placeholder="Payment Method" value={formData.paymentMethod} onChange={handleChange} required>
            <option value="" disabled>Payment Method</option>
            <option value="Cash on Delivery">Cash on Delivery</option>
            <option value="Sender Pays">Sender Pays</option>
          </select>
          <div className="readonly-field">
            <label>Delivery Charge: </label>
            <span>Rs.{formData.amount}</span>
          </div>
        </div>
        <button type="submit" className="submit-btn">Submit</button>
      </form>
    </div>
    </div>
  );
}


